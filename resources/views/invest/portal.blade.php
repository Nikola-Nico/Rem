@extends('layouts.rem', ['entry' => ['resources/css/invest-app.css', 'resources/js/invest.js'], 'i18n' => 'invest'])
@section('title', 'REM Invest · '.__('Private investor portal'))
@section('content')
  <header class="top">
    <div class="wrap top__in">
      <div class="brand"><img class="logo" src="{{ asset('brand/rem-logo-navy.png') }}" alt="REM" width="943" height="366"><span class="brand__sub"><b>Invest</b></span></div>
      <div class="top__acts">@include('partials.portal-lang', ['route' => 'invest.language'])<a class="top__me" href="#profile"><span><span data-inv="name">{{ $boot['state']['name'] }}</span></span><span class="inv-avatar" aria-hidden="true"><svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg></span></a><form method="post" action="{{ route('logout') }}">@csrf<button type="submit" class="btn btn--ghost top__out">{{ __('Sign out') }}</button></form></div>
    </div>
  </header>
  <section class="hero">
    <img class="hero__img" src="{{ asset('img/skyline.webp') }}" alt="" width="1600" height="1067">
    <div class="wrap hero__in">
      <div class="hero__copy">
        <p class="eyebrow">{{ __('REM Invest · Private investor portal') }}</p>
        <h1 class="h1">{!! __('Welcome, :name.', ['name' => '<span data-inv="first">'.e(Str::before(trim($boot['state']['name']).' ', ' ')).'</span>']) !!}</h1>
        <p class="lead">{{ __('Build your investment plan: choose the categories and how much of your capital goes to each. Then follow the projects and their returns.') }}</p>
      </div>
    </div>
  </section>
  <nav class="inv-tabs" aria-label="{{ __('Portal sections') }}">
    <div class="wrap inv-tabs__in" role="tablist">
      <a href="#invest" role="tab" id="tab-invest" aria-controls="p-invest"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 14.5h2"/></svg><span>{{ __('Invest plan') }}</span></a>
      <a href="#dashboard" role="tab" id="tab-dashboard" aria-controls="p-dashboard"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg><span>{{ __('Dashboard') }}</span></a>
      <a href="#projects" role="tab" id="tab-projects" aria-controls="p-projects"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V8l6-4v16M10 20V10l10 3v7M3 20h18"/></svg><span>{{ __('Projects') }}</span></a>
      <a href="#analytics" role="tab" id="tab-analytics" aria-controls="p-analytics"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19l5-6 4 3 7-9M15 7h5v5"/></svg><span>{{ __('Analytics') }}</span></a>
      <a href="#profile" role="tab" id="tab-profile" aria-controls="p-profile"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg><span>{{ __('Profile') }}</span></a>
    </div>
  </nav>
  <main class="inv wrap" id="invest-app">
    <section class="inv-p" id="p-invest" role="tabpanel" aria-labelledby="tab-invest">
      <div class="inv-plan__head">
        <div>
          <h2 class="h2 inv-p__t">{{ __('My investment plan') }}</h2>
          <p class="muted">{{ __('Tick a category, pick the project and set its share with the slider or by typing the percent.') }}</p>
        </div>
        <label class="field inv-capf"><span>{{ __('Total capital (€) · set by REM') }}</span><input type="text" id="inv-capital" readonly disabled title="{{ __('Only REM can change your capital') }}"></label>
      </div>
      <div class="inv-plan">
        <div class="inv-plan__main" id="inv-plan">
          <p class="inv-freehead" data-inv="freehead" hidden></p>
          <div class="inv-changebar" id="inv-changebar" hidden></div>
          <div class="inv-cols" aria-hidden="true"><span></span><span>{{ __('Category') }}</span><span>{{ __('Project') }}</span><span>{{ __('portal.share') }}</span><span>{{ __('Amount') }}</span></div>
          <ul class="inv-cats" id="inv-cats"></ul>
        </div>
        <aside class="inv-card inv-total" id="inv-total">
          <div class="inv-total__h"><b>{{ __('Total allocation') }}</b><b data-inv="total">0% / 100%</b></div>
          <div class="inv-total__bar"><i data-inv="totalbar"></i></div>
          <p class="inv-total__msg" data-inv="totalmsg"></p>
          <dl class="inv-calc">
            <div><dt>{{ __('Committed') }}</dt><dd data-inv="committed">€0</dd></div>
            <div><dt>{{ __('Allocated now') }}</dt><dd data-inv="alloc">€0</dd></div>
            <div><dt>{{ __('Not allocated') }}</dt><dd data-inv="left">€0</dd></div>
            <div><dt>{{ __('Weighted return') }}</dt><dd class="pos" data-inv="avg">+0%</dd></div>
            <div class="inv-calc__wide"><dt>{{ __('Gain at historical rates') }}</dt><dd class="pos" data-inv="gain">€0</dd></div>
          </dl>
          <button class="btn btn--navy inv-wide" id="inv-confirm" type="button" disabled>{{ __('Confirm the plan') }}</button>
          <p class="inv-ok" id="inv-ok" hidden></p>
          <p class="note">{{ __('An estimate from past category results, not a promise of profit. Confirmed money is locked on its project and can\'t be reused until the project finishes.') }}</p>
        </aside>
      </div>
    </section>

    <section class="inv-p" id="p-dashboard" role="tabpanel" aria-labelledby="tab-dashboard" hidden>
      <h2 class="h2 inv-p__t">{{ __('My dashboard') }}</h2>
      <div class="inv-grid">
        <article class="inv-card inv-cap">
          <p class="label">{{ __('My capital') }}</p>
          <p class="inv-cap__big" data-inv="capital">€0</p>
          <div class="inv-cap__row"><span>{{ __('Invested in projects') }}</span><b data-d="invested">€0</b></div>
          <div class="inv-cap__row"><span>{{ __('Free to invest') }}</span><b data-d="free">€0</b></div>
          <div class="inv-cap__row"><span>{{ __('Expected return on your projects') }}</span><b class="pos" data-d="expected">+0%</b></div>
          <div class="inv-grad" aria-hidden="true"></div>
          <p class="note">{{ __('Expected return: each project\'s target return, weighted by your money in it. It is a target, not a guaranteed profit.') }}</p>
        </article>
        <ul class="inv-stats">
          <li class="inv-card"><span class="label">{{ __('My active projects') }}</span><b data-d="active">0</b><small data-d="active-s"></small></li>
          <li class="inv-card"><span class="label">{{ __('My realized projects') }}</span><b data-d="realized">0</b><small data-d="realized-s"></small></li>
          <li class="inv-card"><span class="label">{{ __('My categories') }}</span><b data-d="cats">0</b><small data-d="cats-s"></small></li>
          <li class="inv-card"><span class="label">{{ __('My profit on realized projects') }}</span><b data-d="profit">€0</b><small data-d="profit-s"></small></li>
        </ul>
      </div>
      <div class="inv-grid">
        <article class="inv-card">
          <div class="inv-card__h"><h3 class="h3">{{ __('My money by category') }}</h3><a href="#analytics" class="link">{{ __('All analytics') }}</a></div>
          <ul class="inv-bars" id="dash-bars"></ul>
        </article>
        <article class="inv-card">
          <h3 class="h3">{{ __('Latest activity') }}</h3>
          <ul class="inv-act" id="dash-act"></ul>
          <a class="btn btn--navy inv-wide" href="#projects">{{ __('View my projects →') }}</a>
        </article>
      </div>
    </section>

    <section class="inv-p" id="p-projects" role="tabpanel" aria-labelledby="tab-projects" hidden>
      <h2 class="h2 inv-p__t">{{ __('Projects') }}</h2>
      <div class="inv-seg" role="group" aria-label="{{ __('Which projects') }}">
        <button type="button" data-seg="mine" aria-pressed="true">{{ __('My projects') }} (<span data-d="active">0</span>)</button>
        <button type="button" data-seg="realized" aria-pressed="false">{{ __('My realized') }} (<span data-d="realized">0</span>)</button>
        <button type="button" data-seg="open" aria-pressed="false">{{ __('Open to invest') }} (<span data-d="open">0</span>)</button>
      </div>
      <p class="muted inv-seg__note" id="inv-seg-note"></p>
      <ul class="inv-projects" id="inv-projects"></ul>
    </section>

    <section class="inv-p" id="p-analytics" role="tabpanel" aria-labelledby="tab-analytics" hidden>
      <h2 class="h2 inv-p__t">{{ __('Historical returns') }}</h2>
      <p class="lead">{{ __('Calculated results by category, for presenting the platform.') }}</p>
      <div class="inv-grid">
        <article class="inv-card">
          <p class="label">{{ __('Average return on your chosen categories') }}</p>
          <p class="inv-cap__big pos" data-inv="avg">+0%</p>
          <p class="note">{{ __('Weighted by your current allocation. It is not a forecast.') }}</p>
          <ul class="inv-bars inv-bars--all" id="an-bars"></ul>
        </article>
        <article class="inv-card">
          <h3 class="h3">{{ __('Analysis') }}</h3>
          <div class="inv-an">
            <h4>{{ __('Buying and renovating') }}</h4>
            <p>{{ __('In this portfolio, renovation projects have an average historical return of 28.6%. Profit depends on the purchase price, the renovation, how long the sale takes and the costs.') }}</p>
            <h4>{{ __('Diversification') }}</h4>
            <p>{{ __('Spreading capital over more categories can lower concentration, but it does not remove investment risk.') }}</p>
            <h4>{{ __('Your mix') }}</h4>
            <p id="an-mix"></p>
          </div>
        </article>
      </div>
    </section>

    <section class="inv-p" id="p-profile" role="tabpanel" aria-labelledby="tab-profile" hidden>
      <h2 class="h2 inv-p__t">{{ __('My profile') }}</h2>
      <div class="inv-grid">
        <article class="inv-card inv-prof">
          <span class="inv-avatar" aria-hidden="true"><svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg></span>
          <p class="inv-prof__n" data-inv="name">{{ $boot['state']['name'] }}</p>
          <span class="inv-badge" data-inv="badge">{{ __('Anonymous investor') }}</span>
          <label class="field"><span>{{ __('First and last name') }}</span><input type="text" id="inv-name" maxlength="60" autocomplete="name"></label>
        </article>
        <article class="inv-card">
          <h3 class="h3">{{ __('Profile privacy') }}</h3>
          <p class="muted">{{ __('Choose whether other investors can see your name in the REM Invest community.') }}</p>
          <div class="inv-priv" role="radiogroup" aria-label="{{ __('Profile privacy') }}">
            <label class="inv-opt"><input type="radio" name="privacy" value="anon"><span><b>{{ __('I want to stay anonymous') }}</b><small>{{ __('Other investors can\'t see my name.') }}</small></span></label>
            <label class="inv-opt"><input type="radio" name="privacy" value="visible"><span><b>{{ __('I want to be visible') }}</b><small>{{ __('Other investors can see my name.') }}</small></span></label>
          </div>
          <div class="inv-seen">
            <p class="label">{{ __('How other investors see me') }}</p>
            <p class="inv-seen__n" data-inv="seen">{{ __('Anonymous investor #:n', ['n' => Str::after($boot['state']['id'], 'INV-')]) }}</p>
            <p class="note">{{ __('Your investment amount, personal documents and financial data stay private in both modes.') }}</p>
          </div>
          <details class="faq__item"><summary>{{ __('Privacy policy') }}<span class="faq__plus" aria-hidden="true">+</span></summary><p>{{ __('[MISSING: REM Invest privacy policy text]') }}</p></details>
        </article>
      </div>
    </section>
  </main>
  <footer class="foot"><div class="wrap foot__in"><span class="foot__brand"><img class="logo logo--foot" src="{{ asset('brand/rem-logo-navy.png') }}" alt="REM" width="943" height="366"><span>© {{ date('Y') }} REM Real Estate · REM Invest</span></span><a class="foot__credit" href="https://next.edu.mk" target="_blank" rel="noopener">{{ __('Project made at') }} <img src="{{ asset('brand/brainster-next-logo.svg') }}" alt="Brainster Next College" width="178" height="38" loading="lazy"></a><span>{{ __('Private portal for invited investors.') }}</span></div></footer>
  <div class="inv-alert" id="inv-alert" role="alert" hidden><b id="inv-alert-h">{{ __('Budget reached.') }}</b> <span id="inv-alert-t"></span><button type="button" class="x" id="inv-alert-x" aria-label="{{ __('Close') }}">×</button></div>
  <dialog class="inv-dlg" id="inv-dlg" aria-labelledby="inv-dlg-t"><form method="dialog"><button class="x" aria-label="{{ __('Close') }}">×</button></form><div id="inv-dlg-b"></div></dialog>
@endsection
