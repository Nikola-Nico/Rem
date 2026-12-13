<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{!! __('Furnishing &amp; renovation · REM Real Estate') !!}</title>
  <meta name="description" content="{{ __('Furnishing & renovation: From bare walls to guest-ready. Custom quote per project.') }}">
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
          <p class="eyebrow">{!! __('Service 2 of 7') !!}</p>
          <h1 class="h1">{!! __('Furnishing &amp; renovation') !!}</h1>
          <p class="lead">{!! __('From bare walls to guest-ready.') !!}</p>
          
        </div>
        <div class="hero__visual"><figure class="ph ph--img "><img src="/assets/images/stock/svc-furnishing.webp" alt="{{ __('Furnishing & renovation') }}" loading="lazy" width="904" height="520"><figcaption class="ph__tag">{!! __('IMAGE') !!}</figcaption></figure></div>
      </div>
    </section>

    <section class="pband svc-explain">
      <figure class="pband__bg"><img src="/assets/images/stock/renovation.webp" alt="{{ __('Furnishing & renovation') }}" loading="lazy" width="1600" height="1067"></figure>
      <div class="wrap pband__in"><div class="pband__text">
          <p class="eyebrow">{!! __('The service') !!}</p>
          <h2 class="h2">{!! __('How furnishing &amp; renovation works with REM') !!}</h2>
          <p class="lead">{!! __('From bare walls to guest-ready. We design the interior, source furniture, manage suppliers and renovation, then set up and style the flat ready for photos.') !!}</p>
          <ul class="dash"><li>{!! __('Interior design') !!}</li><li>{!! __('Sourcing and suppliers') !!}</li><li>{!! __('Renovation coordination') !!}</li><li>{!! __('On-site setup and styling') !!}</li></ul>
      </div></div>
    </section>
    <section class="sec" id="pricing">
      <div class="wrap price-split">
        <div><p class="eyebrow">{!! __('Pricing') !!}</p><h2 class="h2">{!! __('Clear price, up front') !!}</h2><p class="muted">[MISSING: typical budget ranges]</p></div>
        <div class="price-box"><p class="price-box__big">{!! __('Custom quote') !!}</p><p class="muted">{!! __('per project') !!}</p></div>
      </div>
      <div class="wrap"></div>
    </section>
    <nav class="prevnext" aria-label="{{ __('More services') }}">
      <div class="wrap">
        <a class="btn btn--ghost-gold" href="{{ lurl('/services/3d-rendering') }}">{!! __('← 3D rendering') !!}</a>
        <a class="btn btn--navy" href="{{ lurl('/services') }}">{!! __('All services') !!}</a>
        <a class="btn btn--ghost-gold" href="{{ lurl('/services/short-term-rental') }}">{!! __('Short-term rental →') !!}</a>
      </div>
    </nav>

    <section class="cta-band cta-band--photo">
      <img class="cta-band__bg" src="/assets/images/stock/renovation.webp" alt="{{ __('A carpenter at work') }}" loading="lazy" width="1600" height="1067">
      <div class="wrap">
        <h2 class="h2">{!! __('Ready to start with furnishing &amp; renovation?') !!}</h2>
        <div class="cta-band__btns"><a class="btn btn--gold" href="{{ lurl('/book-a-call?i=owner&service=furnishing-renovation') }}">{!! __('Book a call') !!}</a></div>
      </div>
    </section>

  </main>
  @include('partials.footer')
</body>
</html>
