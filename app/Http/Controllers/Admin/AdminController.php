<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Mail\InviteMail;
use App\Models\Inquiry;
use App\Models\Investor;
use App\Models\Project;
use App\Services\Plans;
use Database\Seeders\DemoSeeder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;
use Illuminate\View\View;

/** REM Admin: confirmed plans, locks, investor accounts and finished projects. */
class AdminController extends Controller
{
    public function show(): View
    {
        return view('admin.panel', ['boot' => $this->payload()]);
    }

    public function state(): JsonResponse
    {
        return response()->json($this->payload());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:60', function ($attr, $value, $fail) {
                if (count(preg_split('/\s+/', trim($value))) < 2) {
                    $fail("Add the investor's first and last name.");
                }
            }],
            'email' => ['required', 'email', 'max:80', 'unique:investors,email'],
            'phone' => ['nullable', 'string', 'max:30'],
            'capital' => ['required', 'integer', 'min:1', 'max:1000000000'],
            'privacy' => ['required', Rule::in(['anon', 'visible'])],
        ], [
            'email.unique' => __('An account with this email already exists.'),
            'email.*' => __('Add a valid email address.'),
            'capital.*' => __('Add the agreed capital in euros.'),
        ]);
        $data['name'] = preg_replace('/\s+/', ' ', trim($data['name']));
        $investor = Investor::create($data);
        $investor->log('opened', 'Account opened', 'REM opened your REM Invest account with a capital of '.Plans::eur($investor->capital).'.');

        $sent = $this->sendInvite($investor); // before payload(), so the list shows the invite

        return response()->json($this->payload() + ['created' => $investor->code] + $sent);
    }

    /** REM adds money to an investor's capital. Confirmed plans can't be changed here. */
    public function addFunds(Request $request, Investor $investor): JsonResponse
    {
        $data = $request->validate(['amount' => ['required', 'integer', 'min:1', 'max:1000000000']], [
            'amount.*' => __('Add an amount of more than €0, in whole euros.'),
        ]);
        Plans::addFunds($investor, $data['amount']);

        return response()->json($this->payload());
    }

    /** Emails a new one-time link to set a password; any older link stops working. */
    public function invite(Investor $investor): JsonResponse
    {
        $result = $this->sendInvite($investor);

        return response()->json($this->payload() + $result);
    }

    /**
     * Makes the link and emails it to the investor. If the email can't be sent
     * the link is still returned, so REM can send it another way.
     */
    private function sendInvite(Investor $investor): array
    {
        $reset = $investor->password !== null;
        $link = $investor->newInvite();
        try {
            Mail::to($investor->email, $investor->name)->send(new InviteMail($investor, $link, $reset));

            return ['link' => $link, 'mailed' => true];
        } catch (\Throwable $e) {
            report($e);

            return ['link' => $link, 'mailed' => false, 'mailError' => __('The email could not be sent. Check the mail settings in .env.')];
        }
    }

    /** The investor loses access; plans already confirmed stay on the plans list. */
    public function destroy(Investor $investor): JsonResponse
    {
        if ($investor->commitments()->exists()) {
            $investor->clearInvite();
            $investor->delete();
        } else {
            $investor->forceDelete();
        }

        return response()->json($this->payload());
    }

    public function approve(Investor $investor): JsonResponse
    {
        Plans::approve($investor);

        return response()->json($this->payload());
    }

    public function release(Investor $investor): JsonResponse
    {
        Plans::release($investor);

        return response()->json($this->payload());
    }

    public function keepLocked(Investor $investor): JsonResponse
    {
        Plans::keepLocked($investor);

        return response()->json($this->payload());
    }

    public function finish(Project $project): JsonResponse
    {
        $result = Plans::finish($project);

        return response()->json($this->payload() + ['finished' => $result]);
    }

    /** Website "Book a call" requests: new, contacted or closed. */
    public function inquiryStatus(Request $request, Inquiry $inquiry): JsonResponse
    {
        $data = $request->validate(['status' => ['required', Rule::in(Inquiry::STATUSES)]]);
        $inquiry->update(['status' => $data['status'], 'status_at' => now()]);

        return response()->json($this->payload());
    }

    /** Sample investors and projects only; website enquiries are real and stay. */
    public function reset(): JsonResponse
    {
        abort_unless(config('rem.demo'), 404);
        (new DemoSeeder)->run();

        return response()->json($this->payload());
    }

    private function payload(): array
    {
        $investors = Investor::withTrashed()->with('commitments')
            ->where(fn ($q) => $q->whereNull('deleted_at')->orWhereHas('commitments'))
            ->latest('id')->get();

        return [
            'investors' => $investors->map->toAdmin()->values()->all(),
            'projects' => Project::forClient(),
            'inquiries' => Inquiry::latest()->latest('id')->limit(300)->get()->map->toAdmin()->all(),
        ];
    }
}
