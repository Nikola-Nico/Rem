<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{!! __('Services &amp; pricing · REM Real Estate') !!}</title>
  <meta name="description" content="{{ __('Every part of your property. One team. Published prices: 3D rendering, furnishing, short-term rental (70/30), long-term management (€50/month), empty property care (€25/month), cleaning (from €28) and buying & selling (2% + 2%).') }}">
  <meta name="theme-color" content="#0E1A2B">
  <link rel="icon" type="image/png" href="/assets/images/brand/favicon.png">
  @vite(['resources/css/app.css', 'resources/css/pages.css', 'resources/js/site.js'])
  @include('partials.i18n')
</head>
<body data-page="services">
  <a class="skip-link" href="#main">{!! __('Skip to content') !!}</a>
  @include('partials.header')
  <main id="main">

    <section class="hero hero--short hero--photo">
      <div class="hero__visual"><figure class="ph ph--img"><img class="" src="/assets/images/stock/living-wide.webp" alt="{{ __('A calm, furnished living room') }}" loading="lazy" width="1600" height="1067"></figure></div>
      <div class="wrap">
        <p class="eyebrow">{!! __('Services &amp; pricing') !!}</p>
        <h1 class="h1">{!! __('Every part of your property.<br>One team. Published prices.') !!}</h1>
        <div class="btn-row"><a class="btn btn--navy" href="#pricing">{!! __('Jump to pricing ↓') !!}</a></div>
      </div>
    </section>
    <section class="sec" id="pricing">
      <div class="wrap">
        <p class="eyebrow">{!! __('In detail') !!}</p>
        <h2 class="h2 sec__title">{!! __('What each service includes') !!}</h2>
        <div class="detail">
          <article class="detail__row">
            <div><h3 class="h3 detail__t">{!! __('3D rendering') !!}</h3><p>{!! __('See your rooms before you buy a thing.') !!}</p></div>
            <ul class="dash"><li>{!! __('Photoreal room renders') !!}</li><li>{!! __('Revisions included') !!}</li><li>{!! __('Shopping list of every item') !!}</li><li>{!! __('Delivered in [MISSING] days') !!}</li></ul>
            <div class="detail__price"><strong>{!! __('Quote per project') !!}</strong><a class="btn btn--ghost" href="{{ lurl('/services/3d-rendering') }}">{!! __('Full details →') !!}</a></div>
          </article>
          <article class="detail__row">
            <div><h3 class="h3 detail__t">{!! __('Furnishing &amp; renovation') !!}</h3><p>{!! __('From bare walls to guest-ready.') !!}</p></div>
            <ul class="dash"><li>{!! __('Interior design') !!}</li><li>{!! __('Sourcing and suppliers') !!}</li><li>{!! __('Renovation coordination') !!}</li><li>{!! __('On-site setup and styling') !!}</li></ul>
            <div class="detail__price"><strong>{!! __('Custom quote per project') !!}</strong><a class="btn btn--ghost" href="{{ lurl('/services/furnishing-renovation') }}">{!! __('Full details →') !!}</a></div>
          </article>
          <article class="detail__row">
            <div><h3 class="h3 detail__t">{!! __('Short-term rental') !!}</h3><p>{!! __('Airbnb and Booking, fully run for you.') !!}</p></div>
            <ul class="dash"><li>{!! __('Multi-platform listings') !!}</li><li>{!! __('Guest messages, check-in/out') !!}</li><li>{!! __('Turnover cleaning') !!}</li><li>{!! __('Damage handling') !!}</li><li>{!! __('Monthly reports') !!}</li></ul>
            <div class="detail__price"><strong>{!! __('70 / 30 owner / REM split') !!}</strong><a class="btn btn--ghost" href="{{ lurl('/services/short-term-rental') }}">{!! __('Full details →') !!}</a></div>
          </article>
          <article class="detail__row">
            <div><h3 class="h3 detail__t">{!! __('Long-term management') !!}</h3><p>{!! __('Reliable tenants, zero chasing.') !!}</p></div>
            <ul class="dash"><li>{!! __('Tenant communication') !!}</li><li>{!! __('Rent collection') !!}</li><li>{!! __('Utility bills') !!}</li><li>{!! __('Maintenance coordination') !!}</li></ul>
            <div class="detail__price"><strong>{!! __('€50 per month') !!}</strong><a class="btn btn--ghost" href="{{ lurl('/services/long-term-management') }}">{!! __('Full details →') !!}</a></div>
          </article>
          <article class="detail__row">
            <div><h3 class="h3 detail__t">{!! __('Empty property care') !!}</h3><p>{!! __('Your flat looked after while it’s empty.') !!}</p></div>
            <ul class="dash"><li>{!! __('Regular inspections') !!}</li><li>{!! __('Damage reports with photos') !!}</li><li>{!! __('Utility checks') !!}</li><li>{!! __('Cleaning') !!}</li><li>{!! __('Transport help when you visit') !!}</li></ul>
            <div class="detail__price"><strong>{!! __('€25 per month') !!}</strong><a class="btn btn--ghost" href="{{ lurl('/services/empty-property-care') }}">{!! __('Full details →') !!}</a></div>
          </article>
          <article class="detail__row">
            <div><h3 class="h3 detail__t">{!! __('Cleaning') !!}</h3><p>{!! __('One-off, deep or by subscription.') !!}</p></div>
            <ul class="dash"><li>{!! __('One-off cleaning from ~€28') !!}</li><li>{!! __('Deep clean €47–€96') !!}</li><li>{!! __('Post-renovation €1.5/m²') !!}</li><li>{!! __('Monthly subscriptions') !!}</li></ul>
            <div class="detail__price"><strong>{!! __('from €28 one-off') !!}</strong><a class="btn btn--ghost" href="{{ lurl('/services/cleaning') }}">{!! __('Full details →') !!}</a></div>
          </article>
          <article class="detail__row">
            <div><h3 class="h3 detail__t">{!! __('Buying &amp; selling') !!}</h3><p>{!! __('Sell or buy with one trusted agent.') !!}</p></div>
            <ul class="dash"><li>{!! __('Professional photos') !!}</li><li>{!! __('Listing and marketing') !!}</li><li>{!! __('Buyer screening') !!}</li><li>{!! __('Negotiation and closing') !!}</li></ul>
            <div class="detail__price"><strong>{!! __('2% buyer + 2% seller') !!}</strong><a class="btn btn--ghost" href="{{ lurl('/services/buying-selling') }}">{!! __('Full details →') !!}</a></div>
          </article>
          <article class="detail__row detail__row--soon">
            <div><h3 class="h3 detail__t">{!! __('Rent a car <span class="soon">Coming soon</span>') !!}</h3><p>{!! __('A car for your stay in North Macedonia, arranged by REM.') !!}</p></div>
            <ul class="dash"><li>[MISSING: car types, pick-up points and pricing]</li></ul>
            <div class="detail__price">{!! __('<strong>Coming soon</strong>') !!}</div>
          </article>
        </div>
      </div>
    </section>

    <section class="cta-band cta-band--photo">
      <img class="cta-band__bg" src="/assets/images/stock/paperwork.webp" alt="{{ __('Contracts and a calculator on a desk') }}" loading="lazy" width="1600" height="1067">
      <div class="wrap">
        <h2 class="h2">{!! __('Not sure what you need?') !!}</h2>
        <div class="cta-band__btns"><a class="btn btn--gold" href="{{ lurl('/book-a-call') }}">{!! __('Book a call') !!}</a></div>
      </div>
    </section>

  </main>
  @include('partials.footer')
</body>
</html>
