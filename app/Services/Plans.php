<?php

namespace App\Services;

use App\Models\Commitment;
use App\Models\Investor;
use App\Models\Payout;
use App\Models\Project;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * The rules REM Invest and REM Admin share. The browser shows them, the server
 * enforces them:
 *  - a plan shares out 100% of the free capital, never more;
 *  - confirmed money is reserved ('pending') on its project, REM locks it;
 *  - reserved or locked money can't be moved until the project finishes or
 *    REM releases the plan;
 *  - only REM sets the capital (Add funds); REM can't change a confirmed plan,
 *    the investor asks for a change and REM releases it or keeps it.
 */
class Plans
{
    public static function categoryIds(): array
    {
        return array_column(config('rem.categories'), 'id');
    }

    public static function eur(int|float $n): string
    {
        return '€'.number_format($n);
    }

    private static function fail(string $message): never
    {
        throw ValidationException::withMessages(['plan' => __($message)]);
    }

    /**
     * Normalises an alloc object from the browser and checks it against the
     * investor's commitments. Committed categories are kept out of the draft.
     */
    public static function cleanAlloc(Investor $inv, array $alloc): array
    {
        $committed = $inv->commitments->pluck('category')->all();
        $out = [];
        $total = 0;
        foreach (self::categoryIds() as $cat) {
            $a = $alloc[$cat] ?? [];
            $on = ! in_array($cat, $committed, true) && filter_var($a['on'] ?? false, FILTER_VALIDATE_BOOL);
            $pct = $on ? max(0, min(100, (int) ($a['pct'] ?? 0))) : 0;
            $project = isset($a['project']) && is_string($a['project']) ? $a['project'] : null;
            $out[$cat] = ['on' => $on, 'pct' => $on ? $pct : 0, 'project' => $on ? $project : null];
            $total += $pct;
        }
        if ($total > 100) {
            self::fail('Your plan can share out at most 100% of your free capital.');
        }

        return $out;
    }

    /** Saves the investor's own edits: name, privacy and the unconfirmed plan. The capital is set by REM. */
    public static function saveDraft(Investor $inv, array $data): Investor
    {
        return DB::transaction(function () use ($inv, $data) {
            $inv->load('commitments');
            if (array_key_exists('name', $data)) {
                $inv->name = trim($data['name']) ?: $inv->name;
            }
            if (array_key_exists('privacy', $data)) {
                $inv->privacy = $data['privacy'];
            }
            if (array_key_exists('alloc', $data)) {
                $inv->draft = self::cleanAlloc($inv, $data['alloc']);
            }
            $inv->save();

            return $inv->fresh('commitments');
        });
    }

    /** Confirms the plan: every chosen category becomes money reserved on its project. */
    public static function confirm(Investor $inv, array $alloc): Investor
    {
        return DB::transaction(function () use ($inv, $alloc) {
            $inv->load('commitments');
            $alloc = self::cleanAlloc($inv, $alloc);
            $free = $inv->capital - $inv->commitments->sum('amount');
            if ($free <= 0) {
                self::fail('All of your capital is already committed to projects.');
            }
            $chosen = array_filter($alloc, fn ($a) => $a['on'] && $a['pct'] > 0);
            if (array_sum(array_column($chosen, 'pct')) !== 100) {
                self::fail('Your plan has to add up to exactly 100% before you confirm it.');
            }
            $open = Project::active()->get()->keyBy('id');

            $new = [];
            foreach ($chosen as $cat => $a) {
                $p = $open->get($a['project']);
                if (! $p || $p->cat !== $cat) {
                    self::fail('Pick an open project for every category in your plan.');
                }
                $new[$cat] = ['amount' => (int) round($free * $a['pct'] / 100), 'project' => $p->id];
            }
            // rounding leftovers go to the largest new commitment
            $diff = $free - array_sum(array_column($new, 'amount'));
            if ($diff !== 0) {
                $big = array_key_first($new);
                foreach ($new as $cat => $n) {
                    if ($n['amount'] > $new[$big]['amount']) {
                        $big = $cat;
                    }
                }
                $new[$big]['amount'] += $diff;
            }
            foreach ($new as $cat => $n) {
                $inv->commitments()->create(['category' => $cat, 'project_id' => $n['project'], 'amount' => $n['amount'], 'status' => 'pending']);
            }
            $inv->draft = array_map(fn () => ['on' => false, 'pct' => 0, 'project' => null], $alloc);
            $inv->confirmed_at = now();
            $inv->save();
            $names = $open->only(array_column($new, 'project'))->pluck('name')->join(', ', ' and ');
            $inv->log('confirmed', 'Plan confirmed', self::eur($free).' reserved on '.$names.'. Waiting for REM to approve.');

            return $inv->fresh('commitments');
        });
    }

    /** The investor asks REM to release the confirmed plan so they can build a new one. */
    public static function requestChange(Investor $inv, ?string $note): Investor
    {
        if (! $inv->commitments()->exists()) {
            self::fail('There is no confirmed plan to change.');
        }
        if ($inv->change_request) {
            self::fail('You have already asked REM to change your plan.');
        }
        $inv->update(['change_request' => true, 'change_note' => trim((string) $note) ?: null]);
        $inv->log('change', 'You asked to change your plan', $inv->change_note);

        return $inv->fresh('commitments');
    }

    /** The investor takes back a change request REM hasn't answered yet. */
    public static function withdrawChange(Investor $inv): Investor
    {
        if (! $inv->change_request) {
            self::fail('There is no open change request.');
        }
        $inv->update(['change_request' => false, 'change_note' => null]);
        $inv->log('withdrawn', 'Change request withdrawn', 'Your plan stays as it is.');

        return $inv->fresh('commitments');
    }

    // ------------------------------------------------------------ REM Admin

    /** REM approves the plan: the reserved money is locked on its projects. */
    public static function approve(Investor $inv): Investor
    {
        $pending = (int) $inv->commitments()->where('status', 'pending')->sum('amount');
        $inv->commitments()->update(['status' => 'locked']);
        if ($pending > 0) {
            $inv->log('approved', 'Plan approved by REM', self::eur($pending).' is now locked on your projects until they finish.');
        }

        return $inv->fresh('commitments');
    }

    public static function release(Investor $inv): Investor
    {
        return DB::transaction(function () use ($inv) {
            $freed = (int) $inv->commitments()->sum('amount');
            $inv->commitments()->delete();
            $inv->update(['change_request' => false, 'change_note' => null, 'confirmed_at' => null]);
            $inv->log('released', 'Plan released by REM', self::eur($freed).' is free again. You can build a new plan.');

            return $inv->fresh('commitments');
        });
    }

    public static function keepLocked(Investor $inv): Investor
    {
        $inv->update(['change_request' => false, 'change_note' => null]);
        $inv->log('kept', 'Change request declined', 'REM kept your plan as it is. Your money stays on its projects.');

        return $inv->fresh('commitments');
    }

    /** REM adds money to the investor's capital. It is free for a new plan at once. */
    public static function addFunds(Investor $inv, int $amount): Investor
    {
        if ($amount <= 0) {
            self::fail('Add an amount of more than €0.');
        }
        $inv->increment('capital', $amount);
        $inv->log('funds', 'Funds added', '+'.self::eur($amount).' added to your capital by REM. It is free for your plan.');

        return $inv->fresh('commitments');
    }

    /**
     * Closes a project: every commitment on it is paid back, locked money with
     * the project's target return, and the money is free for a new plan.
     *
     * @return array{paid:int, investors:int}
     */
    public static function finish(Project $p): array
    {
        if (! $p->isActive()) {
            self::fail('This project is already finished.');
        }

        return DB::transaction(function () use ($p) {
            $paid = 0;
            $who = [];
            foreach (Commitment::with('investor')->where('project_id', $p->id)->get() as $c) {
                $gain = $c->status === 'locked' ? (int) round($c->amount * $p->target / 100) : 0;
                $inv = $c->investor;
                $inv->capital += $gain;
                $draft = $inv->alloc();
                $draft[$c->category] = ['on' => false, 'pct' => 0, 'project' => null];
                $inv->draft = $draft;
                $inv->save();
                Payout::create([
                    'investor_id' => $inv->id, 'project_id' => $p->id, 'category' => $c->category,
                    'amount' => $c->amount, 'gain' => $gain, 'approved' => $c->status === 'locked', 'paid_at' => now(),
                ]);
                $inv->log('payout', $p->name.' finished', $gain
                    ? sprintf('%s paid back: your %s plus %s return (+%s%%).', self::eur($c->amount + $gain), self::eur($c->amount), self::eur($gain), rtrim(rtrim(number_format($p->target, 1), '0'), '.'))
                    : self::eur($c->amount).' returned to you. It was reserved but not yet approved, so no return was paid.');
                $paid += $c->amount + $gain;
                $who[$inv->id] = $inv;
                $c->delete();
            }
            // nothing left to change for an investor whose last project finished
            foreach ($who as $inv) {
                if (! $inv->commitments()->exists()) {
                    $inv->update(['change_request' => false, 'change_note' => null, 'confirmed_at' => null]);
                }
            }
            $p->update([
                'status' => 'realized',
                'value' => (int) round($p->invest * (1 + $p->target / 100)),
                'months' => null,
                'finished_at' => now(),
            ]);

            return ['paid' => $paid, 'investors' => count($who)];
        });
    }
}
