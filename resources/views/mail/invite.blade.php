@php($first = Str::before(trim($investor->name).' ', ' '))
<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:0;background:#f7f5f0;font-family:Montserrat,Helvetica,Arial,sans-serif;color:#0e1a2b;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f5f0;padding:32px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fffdf9;border:1px solid #d9d6cd;border-radius:6px;">
        <tr><td style="padding:28px 32px 0;">
          <img src="{{ asset('brand/rem-logo-navy.png') }}" alt="REM" width="110" style="display:block;height:auto;border:0;">
        </td></tr>
        <tr><td style="padding:20px 32px 8px;">
          <h1 style="margin:0 0 14px;font-family:'Cormorant Garamond',Georgia,serif;font-weight:400;font-size:30px;line-height:1.2;">
            {{ $reset ? 'Set a new password' : "Welcome to REM Invest, {$first}" }}
          </h1>
          <p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#3a434f;">
            @if ($reset)
              REM made a link for you to set a new password for REM Invest, your private investor portal.
            @else
              REM has opened your account on REM Invest, your private investor portal. Set a password to sign in for the first time.
            @endif
          </p>
        </td></tr>
        <tr><td style="padding:6px 32px 18px;">
          <a href="{{ $link }}" style="display:inline-block;background:#0e1a2b;color:#f7f5f0;text-decoration:none;font-size:14px;font-weight:600;letter-spacing:0.04em;padding:13px 26px;border-radius:4px;">
            {{ $reset ? 'Set a new password' : 'Set my password' }}
          </a>
        </td></tr>
        <tr><td style="padding:0 32px 26px;">
          <p style="margin:0 0 10px;font-size:13px;line-height:1.6;color:#556070;">
            The link works once and expires on {{ $investor->invite_expires_at->format('j F Y') }}. After that, sign in at
            <a href="{{ route('login') }}" style="color:#8a7444;">{{ route('login') }}</a> with your email ({{ $investor->email }}) and your password.
          </p>
          <p style="margin:0;font-size:13px;line-height:1.6;color:#556070;">
            If the button doesn't work, copy this address into your browser:<br>
            <span style="word-break:break-all;color:#0e1a2b;">{{ $link }}</span>
          </p>
        </td></tr>
        <tr><td style="padding:16px 32px;border-top:1px solid #d9d6cd;font-size:12px;color:#8b93a0;">
          Didn't expect this email? Ignore it and nothing changes. · © {{ date('Y') }} REM Real Estate
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
