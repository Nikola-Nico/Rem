@extends('layouts.rem', ['entry' => 'resources/css/gate.css'])
@section('title', 'REM Invest · '.__('Set your password'))
@section('content')
  <main class="gate">
    <form class="adm-card adm-form gate__card" method="post" action="{{ route('invest.invite', $token) }}">
      @csrf
      <img class="logo" src="{{ asset('brand/rem-logo-navy.png') }}" alt="REM" width="943" height="366">
      @include('partials.portal-lang', ['route' => 'invest.language'])
      <h1 class="h2">{{ __('Welcome, :name.', ['name' => Str::before(trim($investor->name).' ', ' ')]) }}</h1>
      <p class="muted">{{ __('Set a password for REM Invest. After this you sign in with your email and this password. This link works only once.') }}</p>
      <label class="field"><span>{{ __('Email') }}</span><input type="email" value="{{ $investor->email }}" readonly autocomplete="username"></label>
      <label class="field"><span>{{ __('New password (at least 8 characters)') }}</span><input name="password" type="password" required minlength="8" autofocus autocomplete="new-password"></label>
      <label class="field"><span>{{ __('Repeat the password') }}</span><input name="password_confirmation" type="password" required minlength="8" autocomplete="new-password"></label>
      @if ($errors->any())
        <p class="adm-err" role="alert">{{ $errors->first() }}</p>
      @endif
      <button class="btn btn--navy" type="submit">{{ __('Set password and sign in') }}</button>
    </form>
  </main>
@endsection
