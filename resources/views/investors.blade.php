<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{!! __('Investors · REM Real Estate') !!}</title>
  <meta name="description" content="{{ __('Bought a new-build unit? REM designs, furnishes, rents and later sells it for you. One partner for the whole investment.') }}">
  <meta name="theme-color" content="#0E1A2B">
  <link rel="icon" type="image/png" href="/assets/images/brand/favicon.png">
  @vite(['resources/css/app.css', 'resources/css/pages.css', 'resources/js/site.js'])
  @include('partials.i18n')
</head>
<body data-page="investors">
  <a class="skip-link" href="#main">{!! __('Skip to content') !!}</a>
  @include('partials.header')
  <main id="main">


    <section class="hero  hero--photo">
      <div class="wrap hero__in">
        <div class="hero__copy">
          <p class="eyebrow">{!! __('Investors') !!}</p>
          <h1 class="h1">{!! __('From bare walls<br>to first booking.') !!}</h1>
          <p class="lead">{!! __('Bought a new-build unit? REM designs, furnishes, rents and later sells it for you. One partner for the whole investment.') !!}</p>
          
        </div>
        <div class="hero__visual"><figure class="ph ph--img "><img src="/assets/images/tower-night-clean.webp" alt="{{ __('A REM residential building at night') }}" loading="lazy" width="904" height="520"><figcaption class="ph__tag">{!! __('IMAGE') !!}</figcaption></figure></div>
      </div>
    </section>
    <section class="sec">
      <div class="wrap simple">
        <p class="eyebrow">{!! __('How it works') !!}</p>
        <h2 class="h2 sec__title">{!! __('You buy the unit. We make it earn.') !!}</h2>
        <p class="lead">{!! __('REM designs the flat in 3D, furnishes it, finds guests or tenants, keeps it clean and cared for, and sells it with you when the time is right. You get one contact, published prices and regular reports, wherever you live.') !!}</p>
        <div class="btn-row"><a class="btn btn--gold" href="{{ lurl('/book-a-call?i=investor') }}">{!! __('Book a call') !!}</a></div>
        <p class="invest-login">{!! __('Already investing with REM?') !!} <a href="{{ (app()->getLocale() === 'mk' ? route('invest.language', 'mk') : route('login')) }}">{!! __('Sign in to REM Invest') !!}</a>{!! __(', your private investor portal.') !!}</p>
      </div>
    </section>

  </main>
  @include('partials.footer')
</body>
</html>
