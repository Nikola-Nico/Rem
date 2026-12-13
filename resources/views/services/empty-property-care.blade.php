<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{!! __('Empty property care · REM Real Estate') !!}</title>
  <meta name="description" content="{{ __('Empty property care: Your flat looked after while it’s empty. €25 per month.') }}">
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
          <p class="eyebrow">{!! __('Service 5 of 7') !!}</p>
          <h1 class="h1">{!! __('Empty property care') !!}</h1>
          <p class="lead">{!! __('Your flat looked after while it’s empty.') !!}</p>
          
        </div>
        <div class="hero__visual"><figure class="ph ph--img "><img src="/assets/images/stock/svc-empty-care.webp" alt="{{ __('Empty property care') }}" loading="lazy" width="904" height="520"><figcaption class="ph__tag">{!! __('IMAGE') !!}</figcaption></figure></div>
      </div>
    </section>

    <section class="pband svc-explain">
      <figure class="pband__bg"><img src="/assets/images/stock/empty-room.webp" alt="{{ __('Empty property care') }}" loading="lazy" width="1600" height="1067"></figure>
      <div class="wrap pband__in"><div class="pband__text">
          <p class="eyebrow">{!! __('The service') !!}</p>
          <h2 class="h2">{!! __('How empty property care works with REM') !!}</h2>
          <p class="lead">{!! __('Your flat looked after while nobody lives there. Regular inspections with photos, utility checks, cleaning, and transport help when you come to visit.') !!}</p>
          <ul class="dash"><li>{!! __('Regular inspections') !!}</li><li>{!! __('Damage reports with photos') !!}</li><li>{!! __('Utility checks') !!}</li><li>{!! __('Cleaning') !!}</li><li>{!! __('Transport help when you visit') !!}</li></ul>
      </div></div>
    </section>
    <section class="sec" id="pricing">
      <div class="wrap price-split">
        <div><p class="eyebrow">{!! __('Pricing') !!}</p><h2 class="h2">{!! __('Clear price, up front') !!}</h2><p class="muted">{!! __('Flat monthly fee.') !!}</p></div>
        <div class="price-box"><p class="price-box__big">€25</p><p class="muted">{!! __('per month') !!}</p></div>
      </div>
      <div class="wrap"></div>
    </section>
    <nav class="prevnext" aria-label="{{ __('More services') }}">
      <div class="wrap">
        <a class="btn btn--ghost-gold" href="{{ lurl('/services/long-term-management') }}">{!! __('← Long-term management') !!}</a>
        <a class="btn btn--navy" href="{{ lurl('/services') }}">{!! __('All services') !!}</a>
        <a class="btn btn--ghost-gold" href="{{ lurl('/services/cleaning') }}">{!! __('Cleaning →') !!}</a>
      </div>
    </nav>

    <section class="cta-band cta-band--photo">
      <img class="cta-band__bg" src="/assets/images/stock/video-call.webp" alt="{{ __('A video call on a laptop') }}" loading="lazy" width="1600" height="1067">
      <div class="wrap">
        <h2 class="h2">{!! __('Ready to start with empty property care?') !!}</h2>
        <div class="cta-band__btns"><a class="btn btn--gold" href="{{ lurl('/book-a-call?i=owner&service=empty-property-care') }}">{!! __('Book a call') !!}</a></div>
      </div>
    </section>

  </main>
  @include('partials.footer')
</body>
</html>
