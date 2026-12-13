<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{!! __('Short-term rental · REM Real Estate') !!}</title>
  <meta name="description" content="{{ __('Short-term rental: Airbnb and Booking, fully run for you. 70 / 30 owner / REM split.') }}">
  <meta name="theme-color" content="#0E1A2B">
  <link rel="icon" type="image/png" href="/assets/images/brand/favicon.png">
  @vite(['resources/css/app.css', 'resources/css/pages.css', 'resources/js/site.js'])
  @include('partials.i18n')
</head>
<body data-page="services">
  <a class="skip-link" href="#main">{!! __('Skip to content') !!}</a>
  @include('partials.header')
  <main id="main">


    <nav class="crumb" aria-label="{{ __('Back') }}"><div class="wrap"><a class="crumb__back" href="{{ lurl('/services') }}" data-back>{!! __('← Back') !!}</a></div></nav>

    <section class="hero  hero--photo">
      <div class="wrap hero__in">
        <div class="hero__copy">
          <p class="eyebrow">{!! __('Service 3 of 7') !!}</p>
          <h1 class="h1">{!! __('Short-term rental') !!}</h1>
          <p class="lead">{!! __('Airbnb and Booking, fully run for you.') !!}</p>
          
        </div>
        <div class="hero__visual"><figure class="ph ph--img "><img src="/assets/images/stock/svc-short-term.webp" alt="{{ __('Short-term rental') }}" loading="lazy" width="904" height="520"><figcaption class="ph__tag">{!! __('IMAGE') !!}</figcaption></figure></div>
      </div>
    </section>

    <section class="pband svc-explain">
      <figure class="pband__bg"><img src="/assets/images/stock/hotel-bed.webp" alt="{{ __('Short-term rental') }}" loading="lazy" width="1600" height="1067"></figure>
      <div class="wrap pband__in"><div class="pband__text">
          <p class="eyebrow">{!! __('The service') !!}</p>
          <h2 class="h2">{!! __('How short-term rental works with REM') !!}</h2>
          <p class="lead">{!! __('We list and run your flat on Airbnb and Booking: guests, check-ins, cleaning and damage. You keep 70% of booking income and get a monthly report.') !!}</p>
          <ul class="dash"><li>{!! __('Multi-platform listings') !!}</li><li>{!! __('Guest messages, check-in/out') !!}</li><li>{!! __('Turnover cleaning') !!}</li><li>{!! __('Damage handling') !!}</li><li>{!! __('Monthly reports') !!}</li></ul>
      </div></div>
    </section>
    <section class="sec" id="pricing">
      <div class="wrap price-split">
        <div><p class="eyebrow">{!! __('Pricing') !!}</p><h2 class="h2">{!! __('Clear price, up front') !!}</h2><p class="muted">{!! __('You keep 70% of booking income.') !!}</p></div>
        <div class="price-box"><p class="price-box__big">70 / 30</p><p class="muted">{!! __('owner / REM split') !!}</p></div>
      </div>
      <div class="wrap"></div>
    </section>
    <nav class="prevnext" aria-label="{{ __('More services') }}">
      <div class="wrap">
        <a class="btn btn--ghost-gold" href="{{ lurl('/services/furnishing-renovation') }}">{!! __('← Furnishing &amp; renovation') !!}</a>
        <a class="btn btn--navy" href="{{ lurl('/services') }}">{!! __('All services') !!}</a>
        <a class="btn btn--ghost-gold" href="{{ lurl('/services/long-term-management') }}">{!! __('Long-term management →') !!}</a>
      </div>
    </nav>

    <section class="cta-band cta-band--photo">
      <img class="cta-band__bg" src="/assets/images/stock/handshake.webp" alt="{{ __('A handshake over an agreement') }}" loading="lazy" width="1600" height="1067">
      <div class="wrap">
        <h2 class="h2">{!! __('Ready to start with short-term rental?') !!}</h2>
        <div class="cta-band__btns"><a class="btn btn--gold" href="{{ lurl('/book-a-call?i=owner&service=short-term-rental') }}">{!! __('Book a call') !!}</a></div>
      </div>
    </section>

  </main>
  @include('partials.footer')
</body>
</html>
