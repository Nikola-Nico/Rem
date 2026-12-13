@extends('layouts.rem', ['entry' => 'resources/css/gate.css'])
@section('title', 'REM Invest · '.__('Private investor portal'))
@section('content')
  <main class="gate">
    <div class="adm-card gate__card">
      <img class="logo" src="{{ asset('brand/rem-logo-navy.png') }}" alt="REM" width="943" height="366">
      @include('partials.portal-lang', ['route' => 'invest.language'])
      <h1 class="h2">{{ __($title ?? 'This portal is private.') }}</h1>
      <p class="muted">{{ __($text ?? 'Sign in with the email and password you set from your REM invite link.') }}</p>
      <a class="btn btn--navy" href="{{ route('login') }}">{{ __('Sign in') }}</a>
    </div>
  </main>
@endsection
