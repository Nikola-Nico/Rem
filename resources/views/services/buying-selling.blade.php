<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{!! __('Buying &amp; selling · REM Real Estate') !!}</title>
  <meta name="description" content="{{ __('Buying & selling: Sell or buy with one trusted agent. 2% buyer + 2% seller.') }}">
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
          <p class="eyebrow">{!! __('Service 7 of 7') !!}</p>
          <h1 class="h1">{!! __('Buying &amp; selling') !!}</h1>
          <p class="lead">{!! __('Sell or buy with one trusted agent.') !!}</p>
          
        </div>
        <div class="hero__visual"><figure class="ph ph--img "><img src="/assets/images/stock/svc-buying-selling.webp" alt="{{ __('Buying & selling') }}" loading="lazy" width="904" height="520"><figcaption class="ph__tag">{!! __('IMAGE') !!}</figcaption></figure></div>
      </div>
    </section>

    <section class="pband svc-explain">
      <figure class="pband__bg"><img src="/assets/images/stock/handshake.webp" alt="{{ __('Buying & selling') }}" loading="lazy" width="1600" height="1067"></figure>
      <div class="wrap pband__in"><div class="pband__text">
          <p class="eyebrow">{!! __('The service') !!}</p>
          <h2 class="h2">{!! __('How buying &amp; selling works with REM') !!}</h2>
          <p class="lead">{!! __('Sell your flat or plot with professional photos, listing, buyer screening, negotiation and closing. Buying with us works the same way.') !!}</p>
          <ul class="dash"><li>{!! __('Professional photos') !!}</li><li>{!! __('Listing and marketing') !!}</li><li>{!! __('Buyer screening') !!}</li><li>{!! __('Negotiation and closing') !!}</li></ul>
      </div></div>
    </section>
    <section class="sec" id="pricing">
      <div class="wrap price-split">
        <div><p class="eyebrow">{!! __('Pricing') !!}</p><h2 class="h2">{!! __('Clear price, up front') !!}</h2><p class="muted">{!! __('Commission paid on closing.') !!}</p></div>
        <div class="price-box"><p class="price-box__big">2%</p><p class="muted">{!! __('buyer + 2% seller') !!}</p></div>
      </div>
      <div class="wrap"></div>
    </section>
    <nav class="prevnext" aria-label="{{ __('More services') }}">
      <div class="wrap">
        <a class="btn btn--ghost-gold" href="{{ lurl('/services/cleaning') }}">{!! __('← Cleaning') !!}</a>
        <a class="btn btn--navy" href="{{ lurl('/services') }}">{!! __('All services') !!}</a>
        <a class="btn btn--ghost-gold" href="{{ lurl('/services/3d-rendering') }}">{!! __('3D rendering →') !!}</a>
      </div>
    </nav>

    <section class="cta-band cta-band--photo">
      <img class="cta-band__bg" src="/assets/images/stock/handshake.webp" alt="{{ __('A handshake over an agreement') }}" loading="lazy" width="1600" height="1067">
      <div class="wrap">
        <h2 class="h2">{!! __('Ready to start with buying &amp; selling?') !!}</h2>
        <div class="cta-band__btns"><a class="btn btn--gold" href="{{ lurl('/book-a-call?i=owner&service=buying-selling') }}">{!! __('Book a call') !!}</a></div>
      </div>
    </section>

  </main>
  @include('partials.footer')
</body>
</html>
