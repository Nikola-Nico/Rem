<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{!! __('For owners · REM Real Estate') !!}</title>
  <meta name="description" content="{{ __('Hire one service or all of them: 3D rendering, furnishing, short-term rental, long-term management, empty property care, cleaning, buying and selling. Published prices and monthly reports.') }}">
  <meta name="theme-color" content="#0E1A2B">
  <link rel="icon" type="image/png" href="/assets/images/brand/favicon.png">
  @vite(['resources/css/app.css', 'resources/css/pages.css', 'resources/js/site.js'])
  @include('partials.i18n')
</head>
<body data-page="owners">
  <a class="skip-link" href="#main">{!! __('Skip to content') !!}</a>
  @include('partials.header')
  <main id="main">


    <section class="hero  hero--photo">
      <div class="wrap hero__in">
        <div class="hero__copy">
          <p class="eyebrow">{!! __('For owners') !!}</p>
          <h1 class="h1">{!! __('You own it.<br>We handle the rest.') !!}</h1>
          <p class="lead">{!! __('Hire one service or all of them. One contact, published prices, and monthly reports, even if you live abroad.') !!}</p>
          
        </div>
        <div class="hero__visual"><figure class="ph ph--img "><img src="/assets/images/stock/home-hero.webp" alt="{{ __('A REM-managed suite with a city view') }}" loading="lazy" width="904" height="520"><figcaption class="ph__tag">{!! __('IMAGE / 3D SCENE') !!}</figcaption></figure></div>
      </div>
    </section>
    <section class="sec">
      <div class="wrap sec__intro--center">
        <p class="eyebrow">{!! __('Everything you can hire') !!}</p>
        <h2 class="h2 sec__title">{!! __('Seven services for your property') !!}</h2>
        <p class="lead">{!! __('Hire one or combine them. Each service has its own page with full details and pricing.') !!}</p>
      </div>
      <div class="pbands">

    <article class="pband svc-row" id="3d-rendering">
      <figure class="pband__bg"><img src="/assets/images/stock/svc-3d-rendering.webp" alt="{{ __('3D rendering') }}" loading="lazy" width="1600" height="1067"></figure>
      <div class="wrap pband__in"><div class="pband__text">
              <span class="svc-row__n">01</span>
              <h3 class="h2">{!! __('3D rendering') !!}</h3>
              <p>{!! __('See your rooms before you buy a single piece of furniture. We turn your floor plan and photos into photoreal renders, so you know exactly how the flat will look and what to order.') !!}</p>
              <ul class="dash"><li>{!! __('Room-by-room renders') !!}</li><li>{!! __('Revisions included') !!}</li><li>{!! __('Shopping list of every item') !!}</li></ul>
              <p class="svc-row__price">{!! __('<span>Price:</span> <strong>Quote</strong>') !!}</p>
              <div class="btn-row"><a class="btn btn--navy" href="{{ lurl('/services/3d-rendering') }}">{!! __('Learn more →') !!}</a><a class="btn btn--ghost" href="{{ lurl('/book-a-call?i=owner&service=3d-rendering') }}">{!! __('Get a quote') !!}</a></div>
      </div></div>
    </article>

    <article class="pband pband--right svc-row" id="furnishing-renovation">
      <figure class="pband__bg"><img src="/assets/images/stock/svc-furnishing.webp" alt="{{ __('Furnishing & renovation') }}" loading="lazy" width="1600" height="1067"></figure>
      <div class="wrap pband__in"><div class="pband__text">
              <span class="svc-row__n">02</span>
              <h3 class="h2">{!! __('Furnishing &amp; renovation') !!}</h3>
              <p>{!! __('From bare walls to guest-ready. We design the interior, source furniture, manage suppliers and renovation, then set up and style the flat ready for photos.') !!}</p>
              <ul class="dash"><li>{!! __('Interior design') !!}</li><li>{!! __('Sourcing and suppliers') !!}</li><li>{!! __('On-site setup and styling') !!}</li></ul>
              <p class="svc-row__price">{!! __('<span>Price:</span> <strong>Custom quote</strong>') !!}</p>
              <div class="btn-row"><a class="btn btn--navy" href="{{ lurl('/services/furnishing-renovation') }}">{!! __('Learn more →') !!}</a><a class="btn btn--ghost" href="{{ lurl('/book-a-call?i=owner&service=furnishing-renovation') }}">{!! __('Get a quote') !!}</a></div>
      </div></div>
    </article>

    <article class="pband svc-row" id="short-term-rental">
      <figure class="pband__bg"><img src="/assets/images/stock/svc-short-term.webp" alt="{{ __('Short-term rental') }}" loading="lazy" width="1600" height="1067"></figure>
      <div class="wrap pband__in"><div class="pband__text">
              <span class="svc-row__n">03</span>
              <h3 class="h2">{!! __('Short-term rental') !!}</h3>
              <p>{!! __('We list and run your flat on Airbnb and Booking: guests, check-ins, cleaning and damage. You keep 70% of booking income and get a monthly report.') !!}</p>
              <ul class="dash"><li>{!! __('Multi-platform listings') !!}</li><li>{!! __('Guest messages, check-in/out') !!}</li><li>{!! __('Turnover cleaning, damage handling') !!}</li><li>{!! __('Monthly reports') !!}</li></ul>
              <p class="svc-row__price">{!! __('<span>Price:</span> <strong>70% owner / 30% REM</strong>') !!}</p>
              <div class="btn-row"><a class="btn btn--navy" href="{{ lurl('/services/short-term-rental') }}">{!! __('Learn more →') !!}</a><a class="btn btn--ghost" href="{{ lurl('/book-a-call?i=owner&service=short-term-rental') }}">{!! __('Get a quote') !!}</a></div>
      </div></div>
    </article>

    <article class="pband pband--right svc-row" id="long-term-management">
      <figure class="pband__bg"><img src="/assets/images/stock/svc-long-term.webp" alt="{{ __('Long-term management') }}" loading="lazy" width="1600" height="1067"></figure>
      <div class="wrap pband__in"><div class="pband__text">
              <span class="svc-row__n">04</span>
              <h3 class="h2">{!! __('Long-term rent management') !!}</h3>
              <p>{!! __('Reliable tenants and no chasing. We handle tenant communication, collect rent, pay utility bills and coordinate maintenance for a flat monthly fee.') !!}</p>
              <ul class="dash"><li>{!! __('Tenant communication') !!}</li><li>{!! __('Rent collection') !!}</li><li>{!! __('Utility bills and maintenance') !!}</li></ul>
              <p class="svc-row__price">{!! __('<span>Price:</span> <strong>€50 / month</strong>') !!}</p>
              <div class="btn-row"><a class="btn btn--navy" href="{{ lurl('/services/long-term-management') }}">{!! __('Learn more →') !!}</a><a class="btn btn--ghost" href="{{ lurl('/book-a-call?i=owner&service=long-term-management') }}">{!! __('Get a quote') !!}</a></div>
      </div></div>
    </article>

    <article class="pband svc-row" id="empty-property-care">
      <figure class="pband__bg"><img src="/assets/images/stock/svc-empty-care.webp" alt="{{ __('Empty property care') }}" loading="lazy" width="1600" height="1067"></figure>
      <div class="wrap pband__in"><div class="pband__text">
              <span class="svc-row__n">05</span>
              <h3 class="h2">{!! __('Empty property care') !!}</h3>
              <p>{!! __('Your flat looked after while nobody lives there. Regular inspections with photos, utility checks, cleaning, and transport help when you come to visit.') !!}</p>
              <ul class="dash"><li>{!! __('Regular inspections') !!}</li><li>{!! __('Damage reports and utility checks') !!}</li><li>{!! __('Transport help when you visit') !!}</li></ul>
              <p class="svc-row__price">{!! __('<span>Price:</span> <strong>€25 / month</strong>') !!}</p>
              <div class="btn-row"><a class="btn btn--navy" href="{{ lurl('/services/empty-property-care') }}">{!! __('Learn more →') !!}</a><a class="btn btn--ghost" href="{{ lurl('/book-a-call?i=owner&service=empty-property-care') }}">{!! __('Get a quote') !!}</a></div>
      </div></div>
    </article>

    <article class="pband pband--right svc-row" id="cleaning">
      <figure class="pband__bg"><img src="/assets/images/stock/svc-cleaning.webp" alt="{{ __('Cleaning') }}" loading="lazy" width="1600" height="1067"></figure>
      <div class="wrap pband__in"><div class="pband__text">
              <span class="svc-row__n">06</span>
              <h3 class="h2">{!! __('Cleaning') !!}</h3>
              <p>{!! __('One-off, deep, post-renovation or monthly subscription cleaning, all at fixed published prices.') !!}</p>
              <ul class="dash"><li>{!! __('One-off from ~€28') !!}</li><li>{!! __('Deep clean €47–€96') !!}</li><li>{!! __('Post-renovation €1.5/m²') !!}</li><li>{!! __('Subscriptions €100–€450/mo (Centar)') !!}</li></ul>
              <p class="svc-row__price">{!! __('<span>Price:</span> <strong>Fixed price list</strong>') !!}</p>
              <div class="btn-row"><a class="btn btn--navy" href="{{ lurl('/services/cleaning') }}">{!! __('Learn more →') !!}</a><a class="btn btn--ghost" href="{{ lurl('/book-a-call?i=owner&service=cleaning') }}">{!! __('Get a quote') !!}</a></div>
      </div></div>
    </article>

    <article class="pband svc-row" id="buying-selling">
      <figure class="pband__bg"><img src="/assets/images/stock/svc-buying-selling.webp" alt="{{ __('Buying & selling') }}" loading="lazy" width="1600" height="1067"></figure>
      <div class="wrap pband__in"><div class="pband__text">
              <span class="svc-row__n">07</span>
              <h3 class="h2">{!! __('Buying &amp; selling') !!}</h3>
              <p>{!! __('Sell your flat or plot with professional photos, listing, buyer screening, negotiation and closing. Buying with us works the same way.') !!}</p>
              <ul class="dash"><li>{!! __('Professional photos and listing') !!}</li><li>{!! __('Buyer screening') !!}</li><li>{!! __('Negotiation and closing') !!}</li></ul>
              <p class="svc-row__price">{!! __('<span>Price:</span> <strong>2% buyer + 2% seller</strong>') !!}</p>
              <div class="btn-row"><a class="btn btn--navy" href="{{ lurl('/services/buying-selling') }}">{!! __('Learn more →') !!}</a><a class="btn btn--ghost" href="{{ lurl('/book-a-call?i=owner&service=buying-selling') }}">{!! __('Get a quote') !!}</a></div>
      </div></div>
    </article>
      </div>
    </section>

    <section class="sec">
      <div class="wrap">
        <p class="eyebrow">{!! __('FAQ') !!}</p>
        <h2 class="h2 sec__title">{!! __('Questions owners ask') !!}</h2>
        <div class="faq">
          <details class="faq__item"><summary>{!! __('What does the 30% cover?<span class="faq__plus" aria-hidden="true">+</span>') !!}</summary><p>{!! __('Listing on Airbnb and Booking, guest messages, check-in and check-out, turnover cleaning, damage handling and a monthly report. You keep 70% of booking income.') !!}</p></details>
          <details class="faq__item"><summary>{!! __('Is there a minimum contract?<span class="faq__plus" aria-hidden="true">+</span>') !!}</summary><p>[MISSING: answer]</p></details>
          <details class="faq__item"><summary>{!! __('Can I use my flat when I visit?<span class="faq__plus" aria-hidden="true">+</span>') !!}</summary><p>[MISSING: answer]</p></details>
          <details class="faq__item"><summary>{!! __('Do you cover Ohrid and Bitola?<span class="faq__plus" aria-hidden="true">+</span>') !!}</summary><p>{!! __('Yes. REM works in Skopje, Ohrid and Bitola. [VERIFY: which services run outside Skopje]') !!}</p></details>
        </div>
      </div>
    </section>

    <section class="cta-band cta-band--photo">
      <img class="cta-band__bg" src="/assets/images/stock/house-dusk.webp" alt="{{ __('A modern home lit up at dusk') }}" loading="lazy" width="1600" height="1067">
      <div class="wrap">
        <h2 class="h2">{!! __('Ready to hand it over?') !!}</h2>
        <div class="cta-band__btns"><a class="btn btn--gold" href="{{ lurl('/book-a-call?i=owner') }}">{!! __('Book a call') !!}</a></div>
      </div>
    </section>

  </main>
  @include('partials.footer')
</body>
</html>
