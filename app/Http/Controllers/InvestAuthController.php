<?php

namespace App\Http\Controllers;

use App\Models\Investor;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rules\Password;
use Illuminate\View\View;

/**
 * REM Invest sign-in. REM sends a one-time link; the investor opens it, sets a
 * password and is signed in. After that they sign in with email + password.
 */
class InvestAuthController extends Controller
{
    public function show(): View
    {
        return view('invest.login');
    }

    public function login(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::guard('investor')->attempt($credentials, $request->boolean('remember'))) {
            return back()->withErrors(['email' => __('The email or password is not right.')])->onlyInput('email');
        }
        $request->session()->regenerate();

        return redirect()->intended(route('invest'));
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::guard('investor')->logout();
        $request->session()->regenerate();
        $request->session()->regenerateToken();

        return redirect()->route('login');
    }

    /** The one-time link: shows the "set your password" form. */
    public function invite(string $token): View|Response
    {
        $investor = Investor::findByInvite($token);
        if (! $investor) {
            return $this->invalid();
        }

        return view('invest.set-password', ['investor' => $investor, 'token' => $token]);
    }

    public function accept(Request $request, string $token): RedirectResponse|Response
    {
        $investor = Investor::findByInvite($token);
        if (! $investor) {
            return $this->invalid();
        }
        $request->validate([
            'password' => ['required', 'confirmed', Password::min(8)],
        ], [
            'password.confirmed' => __('The two passwords are not the same.'),
            'password.min' => __('Use at least 8 characters.'),
        ]);

        $investor->password = $request->input('password');
        $investor->save();
        $investor->clearInvite();

        Auth::guard('investor')->login($investor);
        $request->session()->regenerate();

        return redirect()->route('invest');
    }

    private function invalid(): Response
    {
        return response()->view('invest.no-access', [
            'title' => 'This link no longer works.',
            'text' => 'The link is used up or has expired. If you already set your password, sign in below. Otherwise ask your REM advisor for a new link.',
        ], 410);
    }
}
