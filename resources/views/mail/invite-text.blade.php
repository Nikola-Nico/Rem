{{ $reset ? 'Set a new password for REM Invest' : 'Welcome to REM Invest, '.Str::before(trim($investor->name).' ', ' ') }}

{{ $reset ? 'REM made a link for you to set a new password for REM Invest, your private investor portal.' : 'REM has opened your account on REM Invest, your private investor portal. Set a password to sign in for the first time:' }}

{{ $link }}

The link works once and expires on {{ $investor->invite_expires_at->format('j F Y') }}. After that, sign in at {{ route('login') }} with your email ({{ $investor->email }}) and your password.

Didn't expect this email? Ignore it and nothing changes.
REM Real Estate
