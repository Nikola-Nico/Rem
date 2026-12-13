<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{!! __('Cleaning · REM Real Estate') !!}</title>
  <meta name="description" content="{{ __('Cleaning: One-off, deep or by subscription. from €28 one-off.') }}">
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
          <p class="eyebrow">{!! __('Service 6 of 7') !!}</p>
          <h1 class="h1">{!! __('Cleaning') !!}</h1>
          <p class="lead">{!! __('One-off, deep or by subscription.') !!}</p>
          
        </div>
        <div class="hero__visual"><figure class="ph ph--img "><img src="/assets/images/stock/svc-cleaning.webp" alt="{{ __('Cleaning') }}" loading="lazy" width="904" height="520"><figcaption class="ph__tag">{!! __('IMAGE') !!}</figcaption></figure></div>
      </div>
    </section>

    <section class="pband svc-explain">
      <figure class="pband__bg"><img src="/assets/images/stock/bathroom.webp" alt="{{ __('Cleaning') }}" loading="lazy" width="1600" height="1067"></figure>
      <div class="wrap pband__in"><div class="pband__text">
          <p class="eyebrow">{!! __('The service') !!}</p>
          <h2 class="h2">{!! __('How cleaning works with REM') !!}</h2>
          <p class="lead">{!! __('One-off, deep, post-renovation or monthly subscription cleaning, all at fixed published prices.') !!}</p>
          <ul class="dash"><li>{!! __('One-off cleaning from ~€28') !!}</li><li>{!! __('Deep clean €47–€96') !!}</li><li>{!! __('Post-renovation €1.5/m²') !!}</li><li>{!! __('Monthly subscriptions') !!}</li></ul>
      </div></div>
    </section>
    <section class="sec" id="pricing">
      <div class="wrap price-split">
        <div><p class="eyebrow">{!! __('Subscription') !!}</p><h2 class="h2">{!! __('Clear price, up front') !!}</h2><p class="muted">{!! __('Subscriptions €100–€450/month (Centar only).') !!}</p></div>
        <div class="price-box"><p class="price-box__big">{!! __('from €28') !!}</p><p class="muted">{!! __('one-off') !!}</p></div>
      </div>
      <div class="wrap">
        <div class="plans">
          <article class="plan-card"><h3 class="h3">{!! __('Basic') !!}</h3><p class="plan-card__p">{!! __('<b>€100</b> / month') !!}</p><ul><li>✓ [MISSING: visits]</li></ul><a class="btn btn--ghost" href="{{ lurl('/book-a-call?i=owner&service=cleaning&plan=basic') }}">{!! __('Choose plan') !!}</a></article>
          <article class="plan-card plan-card--pop"><span class="label">{!! __('Most popular') !!}</span><h3 class="h3">{!! __('Standard') !!}</h3><p class="plan-card__p">{!! __('<b>€[MISSING]</b> / month') !!}</p><ul><li>✓ [MISSING: visits]</li></ul><a class="btn btn--navy" href="{{ lurl('/book-a-call?i=owner&service=cleaning&plan=standard') }}">{!! __('Choose plan') !!}</a></article>
          <article class="plan-card"><h3 class="h3">{!! __('Premium') !!}</h3><p class="plan-card__p">{!! __('<b>€450</b> / month') !!}</p><ul><li>✓ [MISSING: visits]</li></ul><a class="btn btn--ghost" href="{{ lurl('/book-a-call?i=owner&service=cleaning&plan=premium') }}">{!! __('Choose plan') !!}</a></article>
        </div></div>
    </section>
    <nav class="prevnext" aria-label="{{ __('More services') }}">
      <div class="wrap">
        <a class="btn btn--ghost-gold" href="{{ lurl('/services/empty-property-care') }}">{!! __('← Empty property care') !!}</a>
        <a class="btn btn--navy" href="{{ lurl('/services') }}">{!! __('All services') !!}</a>
        <a class="btn btn--ghost-gold" href="{{ lurl('/services/buying-selling') }}">{!! __('Buying &amp; selling →') !!}</a>
      </div>
    </nav>

    <section class="cta-band cta-band--photo">
      <img class="cta-band__bg" src="/assets/images/stock/kitchen-bright.webp" alt="{{ __('A clean, bright kitchen') }}" loading="lazy" width="1600" height="1067">
      <div class="wrap">
        <h2 class="h2">{!! __('Ready to start with cleaning?') !!}</h2>
        <div class="cta-band__btns"><a class="btn btn--gold" href="{{ lurl('/book-a-call?i=owner&service=cleaning') }}">{!! __('Book a call') !!}</a></div>
      </div>
    </section>

  </main>
  @include('partials.footer')
</body>
</html>
