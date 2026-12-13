@extends('layouts.rem', ['entry' => ['resources/css/admin-app.css', 'resources/js/admin.js'], 'i18n' => 'admin'])
@section('title', 'REM Admin · '.__('Investment plans'))
@section('body', 'adm')
@section('content')
  <header class="top adm-top">
    <div class="wrap top__in">
      <div class="brand"><img class="logo" src="{{ asset('brand/rem-logo-navy.png') }}" alt="REM" width="943" height="366"><span class="brand__sub"><b>{{ __('Admin') }}</b><span>{{ __('REM Invest plans and project locks') }}</span></span></div>
      @include('partials.portal-lang', ['route' => 'admin.language'])
      <form class="adm-who" method="post" action="{{ route('admin.logout') }}">@csrf<span>{{ auth()->user()->name }}</span> <button type="submit" class="btn btn--ghost adm-sm">{{ __('Sign out') }}</button></form>
    </div>
  </header>
  <main class="wrap adm-main">

    <div class="adm-head">
      <div>
        <h1 class="h2">{{ __('Confirmed investment plans') }}</h1>
        <p class="muted">{{ __('Approve a plan to lock each investor\'s money on the projects they chose. Confirmed plans can\'t be edited here: if an investor wants a change, they request it and you release the plan or keep it.') }}</p>
      </div>
      @if (config('rem.demo'))
      <button type="button" class="btn btn--ghost adm-reset" id="adm-reset">{{ __('Reset sample data') }}</button>
      @endif
    </div>

    <ul class="adm-stats">
      <li><span>{{ __('Confirmed plans') }}</span><b data-a="plans">0</b></li>
      <li><span>{{ __('Waiting for approval') }}</span><b data-a="waiting">0</b></li>
      <li><span>{{ __('Locked capital') }}</span><b data-a="locked">€0</b></li>
      <li><span>{{ __('Change requests') }}</span><b data-a="requests">0</b></li>
    </ul>

    <div class="inv-seg adm-seg" role="group" aria-label="{{ __('Filter plans') }}">
      <button type="button" data-f="all" aria-pressed="true">{{ __('All') }}</button>
      <button type="button" data-f="pending" aria-pressed="false">{{ __('Waiting for approval') }}</button>
      <button type="button" data-f="locked" aria-pressed="false">{{ __('Locked') }}</button>
      <button type="button" data-f="request" aria-pressed="false">{{ __('Change requests') }}</button>
    </div>
    <div class="adm-plans" id="adm-plans"></div>

    <section class="adm-enq" id="enquiries" aria-labelledby="enq-t">
      <h2 class="h2 adm-h2" id="enq-t">{{ __('Website enquiries ') }}<span class="adm-count" data-a="enq-new" hidden></span></h2>
      <p class="muted">{{ __('"Book a call" requests from the website. Mark each one as contacted once you have called, and close it when it is done. Investors can be turned into a REM Invest account in one click.') }}</p>
      <div class="inv-seg adm-seg" role="group" aria-label="{{ __('Filter enquiries') }}">
        <button type="button" data-ef="new" aria-pressed="true">{{ __('New') }} (<span data-a="enq-n-new">0</span>)</button>
        <button type="button" data-ef="contacted" aria-pressed="false">{{ __('Contacted') }} (<span data-a="enq-n-contacted">0</span>)</button>
        <button type="button" data-ef="closed" aria-pressed="false">{{ __('Closed') }} (<span data-a="enq-n-closed">0</span>)</button>
        <button type="button" data-ef="all" aria-pressed="false">{{ __('All') }}</button>
      </div>
      <div class="adm-enq__list" id="adm-enq"></div>
    </section>

    <section class="adm-acc" aria-labelledby="acc-t">
      <h2 class="h2 adm-h2" id="acc-t">{{ __('Investor accounts') }}</h2>
      <p class="muted">{{ __('Create an account after the call. You get a one-time link for the investor to set their password; after that they sign in with their email and password. Use Add funds to raise their capital.') }}</p>
      <div class="adm-acc__grid">
        <form class="adm-card adm-form" id="acc-form" novalidate>
          <h3 class="h3">{{ __('New account') }}</h3>
          <label class="field"><span>{{ __('First and last name') }}</span><input name="name" required maxlength="60" autocomplete="off"></label>
          <label class="field"><span>{{ __('Email') }}</span><input name="email" type="email" required maxlength="80" autocomplete="off"></label>
          <label class="field"><span>{{ __('Phone (optional)') }}</span><input name="phone" type="tel" maxlength="30" autocomplete="off"></label>
          <label class="field"><span>{{ __('Agreed capital (€)') }}</span><input name="capital" inputmode="numeric" pattern="[0-9]*" maxlength="10" required autocomplete="off"></label>
          <label class="field"><span>{{ __('Privacy') }}</span><select name="privacy"><option value="anon">{{ __('Anonymous to other investors') }}</option><option value="visible">{{ __('Visible to other investors') }}</option></select></label>
          <p class="adm-err" id="acc-err" hidden></p>
          <button class="btn btn--navy" type="submit">{{ __('Create account') }}</button>
        </form>
        <div class="adm-table-wrap">
          <table class="adm-table" id="adm-accounts">
            <thead><tr><th>{{ __('Investor') }}</th><th>{{ __('ID') }}</th><th class="num">{{ __('Capital') }}</th><th>{{ __('Plan') }}</th><th></th></tr></thead>
            <tbody></tbody>
          </table>
        </div>
      </div>
    </section>

    <h2 class="h2 adm-h2">{{ __('Projects') }}</h2>
    <p class="muted">{{ __('Mark a project as finished to pay back every investor\'s locked money in it, with the project\'s target return. The money is then free for a new plan.') }}</p>
    <div class="adm-table-wrap">
      <table class="adm-table" id="adm-projects">
        <thead><tr><th>{{ __('Project') }}</th><th>{{ __('Category') }}</th><th>{{ __('Progress') }}</th><th class="num">{{ __('Locked') }}</th><th class="num">{{ __('Reserved') }}</th><th class="num">{{ __('Investors') }}</th><th></th></tr></thead>
        <tbody></tbody>
      </table>
    </div>
  </main>
  <footer class="foot"><div class="wrap foot__in"><span class="foot__brand"><img class="logo logo--foot" src="{{ asset('brand/rem-logo-navy.png') }}" alt="REM" width="943" height="366"><span>© {{ date('Y') }} REM Real Estate · REM Admin</span></span><a class="foot__credit" href="https://next.edu.mk" target="_blank" rel="noopener">{{ __('Project made at') }} <img src="{{ asset('brand/brainster-next-logo.svg') }}" alt="Brainster Next College" width="178" height="38" loading="lazy"></a><span>{{ __('For the REM team only.') }}</span></div></footer>
  <div class="inv-alert" id="inv-alert" role="status" hidden><b id="inv-alert-h"></b> <span id="inv-alert-t"></span><button type="button" class="x" id="inv-alert-x" aria-label="{{ __('Close') }}">×</button></div>
@endsection
