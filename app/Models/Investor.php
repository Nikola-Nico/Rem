<?php

namespace App\Models;

use App\Support\ActivityText;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Str;

/** An investor account. Signs in to REM Invest with email + password (guard "investor"). */
class Investor extends Authenticatable
{
    use SoftDeletes;

    protected $fillable = ['code', 'name', 'email', 'phone', 'capital', 'privacy', 'draft', 'change_request', 'change_note', 'confirmed_at'];

    protected $hidden = ['password', 'remember_token', 'invite_token'];

    protected function casts(): array
    {
        return [
            'capital' => 'integer',
            'draft' => 'array',
            'change_request' => 'boolean',
            'confirmed_at' => 'date',
            'invite_expires_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Investor $inv) {
            $inv->code ??= static::nextCode();
        });
    }

    public static function nextCode(): string
    {
        $max = static::withTrashed()->pluck('code')
            ->map(fn ($c) => (int) Str::after($c, 'INV-'))
            ->max() ?? 0;

        return 'INV-'.max(1043, $max + 1);
    }

    public function getRouteKeyName(): string
    {
        return 'code';
    }

    public function commitments(): HasMany
    {
        return $this->hasMany(Commitment::class);
    }

    public function payouts(): HasMany
    {
        return $this->hasMany(Payout::class);
    }

    public function events(): HasMany
    {
        return $this->hasMany(InvestorEvent::class);
    }

    /** Adds a line to the investor's own activity feed. */
    public function log(string $type, string $title, ?string $detail = null): void
    {
        $this->events()->create(['type' => $type, 'title' => $title, 'detail' => $detail]);
    }

    public function committed(): int
    {
        return (int) $this->commitments()->sum('amount');
    }

    // ------------------------------------------------------------ invite links

    /**
     * Makes a new one-time link to set a password (first login, or a new
     * password). Any older link stops working. Only a hash is stored, so the
     * link can be shown just once, to REM.
     */
    public function newInvite(): string
    {
        $token = Str::random(48);
        $this->forceFill([
            'invite_token' => hash('sha256', $token),
            'invite_expires_at' => now()->addDays(config('rem.invite_days')),
        ])->save();

        return route('invest.invite', $token);
    }

    public static function findByInvite(string $token): ?self
    {
        return static::where('invite_token', hash('sha256', $token))
            ->where('invite_expires_at', '>', now())
            ->first();
    }

    public function clearInvite(): void
    {
        $this->forceFill(['invite_token' => null, 'invite_expires_at' => null])->save();
    }

    public function inviteOpen(): bool
    {
        return $this->invite_token && $this->invite_expires_at?->isFuture();
    }

    // ------------------------------------------------------------ for the browser

    /** The unconfirmed plan for every category, filled with defaults. */
    public function alloc(): array
    {
        $draft = $this->draft ?? [];
        $out = [];
        foreach (config('rem.categories') as $c) {
            $d = $draft[$c['id']] ?? [];
            $out[$c['id']] = [
                'on' => (bool) ($d['on'] ?? false),
                'pct' => (int) ($d['pct'] ?? 0),
                'project' => $d['project'] ?? null,
            ];
        }

        return $out;
    }

    /** Same shape the front end used to keep in browser storage. */
    public function toState(): array
    {
        $this->loadMissing('commitments');

        return [
            'id' => $this->code,
            'name' => $this->name,
            'capital' => $this->capital,
            'privacy' => $this->privacy,
            'alloc' => $this->alloc(),
            'locked' => (object) $this->commitments->mapWithKeys(fn (Commitment $c) => [
                $c->category => ['amount' => $c->amount, 'project' => $c->project_id, 'status' => $c->status],
            ])->all(),
            'changeRequest' => $this->change_request,
            'changeNote' => $this->change_note,
            'confirmedAt' => $this->confirmed_at?->toDateString(),
        ];
    }

    /** The investor's own results and history, for the dashboard and the projects tab. */
    public function toPortal(): array
    {
        return $this->toState() + [
            'payouts' => $this->payouts()->latest('paid_at')->latest('id')->get()->map(fn (Payout $p) => [
                'project' => $p->project_id,
                'category' => $p->category,
                'amount' => $p->amount,
                'gain' => $p->gain,
                'approved' => $p->approved,
                'paidAt' => $p->paid_at->toDateString(),
            ])->all(),
            'activity' => $this->events()->latest('created_at')->latest('id')->limit(8)->get()->map(fn (InvestorEvent $e) => [
                'type' => $e->type,
                'title' => ActivityText::title($e->title),
                'detail' => ActivityText::detail($e->detail),
                'at' => $e->created_at->toDateString(),
            ])->all(),
        ];
    }

    /** Admin view: the plan plus account details. Never the password or the link. */
    public function toAdmin(): array
    {
        return $this->toState() + [
            'email' => $this->email,
            'phone' => $this->phone,
            'created' => $this->created_at?->toDateString(),
            'removed' => $this->trashed(),
            'hasPassword' => $this->password !== null,
            'inviteOpen' => $this->inviteOpen(),
            'inviteExpires' => $this->inviteOpen() ? $this->invite_expires_at->toDateString() : null,
        ];
    }
}
