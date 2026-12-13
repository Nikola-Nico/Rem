<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{!! __('REM Real Estate · You own it. We handle the rest.') !!}</title>
  <meta name="description" content="{{ __('One team for your property\'s whole life in North Macedonia: 3D design, furnishing, renting, care, cleaning and sale. One contact. Published prices.') }}">
  <meta name="theme-color" content="#0E1A2B">
  <link rel="icon" type="image/png" href="/assets/images/brand/favicon.png">
  @vite(['resources/css/app.css', 'resources/css/pages.css', 'resources/js/site.js'])
  @include('partials.i18n')
</head>
<body data-page="home">
  <a class="skip-link" href="#main">{!! __('Skip to content') !!}</a>
  @include('partials.header')
  <main id="main">

    <section class="hero hero--home hero--photo">
      <div class="wrap hero__in">
        <div class="hero__copy">
          <p class="eyebrow">{!! __('Across North Macedonia') !!}</p>
          <h1 class="h1">{!! __('You own it.<br>We handle the rest.') !!}</h1>
          <p class="lead">{!! __('One team for your property\'s whole life: 3D design, furnishing, renting, care, cleaning and sale. One contact. Published prices.') !!}</p>
          <div class="btn-row hero__cta">
            <a class="btn btn--gold" href="{{ lurl('/for-owners') }}">{!! __('For owners') !!}</a>
            <a class="btn btn--ghost-gold" href="{{ lurl('/find-a-property') }}">{!! __('Find a property') !!}</a>
          </div>
        </div>
        <div class="hero__visual">
          <figure class="ph ph--img ph--hero"><img src="/assets/images/stock/home-hero.webp" alt="{{ __('A bright, modern furnished living room') }}" loading="lazy" width="904" height="520"><figcaption class="ph__tag">{!! __('IMAGE') !!}</figcaption></figure>
        </div>
      </div>
    </section>

    <section class="pband pband--boxed">
      <figure class="pband__bg"><img src="/assets/images/stock/living-wide.webp" alt="{{ __('A furnished REM apartment with walnut panelling') }}" loading="lazy" width="1600" height="1067"></figure>
      <div class="wrap pband__in"><div class="pband__text">
          <p class="eyebrow">{!! __('For owners') !!}</p>
          <h2 class="h2 split__title">{!! __('You own it. We make it earn.') !!}</h2>
          <p class="lead">{!! __('Rent it, furnish it, keep it safe while empty or sell it. One contact and published prices, even if you live abroad.') !!}</p>
          
          <div class="btn-row"><a class="btn btn--navy" href="{{ lurl('/for-owners') }}">{!! __('Go to For owners →') !!}</a></div>
      </div></div>
    </section>

    <section class="sec split split--flip">
      <div class="wrap split__in">
        <div class="split__copy">
          <p class="eyebrow">{!! __('Find a property') !!}</p>
          <h2 class="h2 split__title">{!! __('Looking for a home or a stay?') !!}</h2>
          <p class="lead">{!! __('Buy, rent long-term or book a short stay in well-kept homes in Skopje and Ohrid.') !!}</p>
          
          <a class="btn btn--navy" href="{{ lurl('/find-a-property') }}">{!! __('Find a property →') !!}</a>
        </div>
        <div class="split__visual"><div class="mini-listings" id="home-listings" aria-label="{{ __('Listings preview') }}"><p class="label">{!! __('Loading listings…') !!}</p></div></div>
      </div>
    </section>

    <section class="sec split">
      <div class="wrap split__in">
        <div class="split__copy">
          <p class="eyebrow">{!! __('Services') !!}</p>
          <h2 class="h2 split__title">{!! __('Everything your property needs.') !!}</h2>
          <p class="lead">{!! __('Six services, one team. Pick the one you need and we take care of the rest.') !!}</p>
          <ul class="tagrow" aria-label="{{ __('Services') }}">
            <li><a href="{{ lurl('/services/3d-rendering') }}">{!! __('3D rendering') !!}</a></li><li><a href="{{ lurl('/services/furnishing-renovation') }}">{!! __('Furnishing') !!}</a></li><li><a href="{{ lurl('/services/short-term-rental') }}">{!! __('Rental') !!}</a></li>
            <li><a href="{{ lurl('/services/empty-property-care') }}">{!! __('Property care') !!}</a></li><li><a href="{{ lurl('/services/cleaning') }}">{!! __('Cleaning') !!}</a></li><li><a href="{{ lurl('/services/buying-selling') }}">{!! __('Buy &amp; sell') !!}</a></li>
          </ul>
          <a class="btn btn--navy" href="{{ lurl('/services') }}">{!! __('See all services →') !!}</a>
        </div>
        <div class="split__visual"><img class="svc-circle" src="/assets/images/brand/services-circle.webp" alt="{{ __('REM services circle: 3D rendering, Furnishing & renovation, Short-term rental, Long-term management, Empty property care, Cleaning, Buying & selling, all with one contact and published prices') }}" loading="lazy" width="1600" height="895"></div>
      </div>
    </section>

    <section class="sec split split--flip">
      <div class="wrap split__in">
        <div class="split__copy">
          <p class="eyebrow">{!! __('Investors') !!}</p>
          <h2 class="h2 split__title">{!! __('From bare walls to first booking.') !!}</h2>
          <p class="lead">{!! __('Turn a new-build unit into a furnished, earning asset with one partner, and sell it with us when you are ready.') !!}</p>
          
          <a class="btn btn--navy" href="{{ lurl('/investors') }}">{!! __('For investors →') !!}</a>
        </div>
        <div class="split__visual"><figure class="ph ph--img "><img src="/assets/images/stock/svc-furnishing.webp" alt="{{ __('A newly furnished living room') }}" loading="lazy" width="904" height="520"><figcaption class="ph__tag">{!! __('IMAGE') !!}</figcaption></figure></div>
      </div>
    </section>

    <section class="sec split">
      <div class="wrap split__in">
        <div class="split__copy">
          <p class="eyebrow">{!! __('About REM') !!}</p>
          <h2 class="h2 split__title">{!! __('One team in Skopje, your whole property.') !!}</h2>
          <p class="lead">{!! __('About 15 people covering design, furnishing, rentals, care, cleaning and sales. We speak English, Macedonian and Turkish.') !!}</p>
          
          <a class="btn btn--navy" href="{{ lurl('/about') }}">{!! __('About REM →') !!}</a>
        </div>
        <div class="split__visual"><figure class="ph ph--img "><img src="/assets/images/stock/office-meeting.webp" alt="{{ __('An office meeting space') }}" loading="lazy" width="904" height="520"><figcaption class="ph__tag">{!! __('IMAGE') !!}</figcaption></figure></div>
      </div>
    </section>

  </main>
  @include('partials.footer')
</body>
</html>
