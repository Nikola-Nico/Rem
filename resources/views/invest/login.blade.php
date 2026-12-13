@extends('layouts.rem', ['entry' => 'resources/css/gate.css'])
@section('title', 'REM Invest · '.__('Sign in'))
@section('content')
  <main class="gate">
    <form class="adm-card adm-form gate__card" method="post" action="{{ route('login') }}">
      @csrf
      <img class="logo" src="{{ asset('brand/rem-logo-navy.png') }}" alt="REM" width="943" height="366">
      @include('partials.portal-lang', ['route' => 'invest.language'])
      <h1 class="h2">{{ __('REM Invest sign in.') }}</h1>
      <p class="muted">{{ __('Private portal for invited investors.') }}</p>
      <label class="field"><span>{{ __('Email') }}</span><input name="email" type="email" value="{{ old('email') }}" required autofocus autocomplete="username"></label>
      <label class="field"><span>{{ __('Password') }}</span><input name="password" type="password" required autocomplete="current-password"></label>
      <label class="gate__remember"><input type="checkbox" name="remember" value="1"> {{ __('Keep me signed in') }}</label>
      @if ($errors->any())
        <p class="adm-err" role="alert">{{ $errors->first() }}</p>
      @endif
      <button class="btn btn--navy" type="submit">{{ __('Sign in') }}</button>
      <p class="note">{{ __('First time here, or forgot your password? Ask your REM advisor for a new link.') }}</p>
    </form>
  </main>
@endsection
