<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{!! __('About · REM Real Estate') !!}</title>
  <meta name="description" content="{{ __('One trusted partner for your whole property. About 15 people in Skopje covering design, furnishing, rentals, care, cleaning and sales, in English, Macedonian and Turkish.') }}">
  <meta name="theme-color" content="#0E1A2B">
  <link rel="icon" type="image/png" href="/assets/images/brand/favicon.png">
  @vite(['resources/css/app.css', 'resources/css/pages.css', 'resources/js/site.js'])
  @include('partials.i18n')
</head>
<body data-page="about">
  <a class="skip-link" href="#main">{!! __('Skip to content') !!}</a>
  @include('partials.header')
  <main id="main">


    <section class="hero  hero--photo">
      <div class="wrap hero__in">
        <div class="hero__copy">
          <p class="eyebrow">{!! __('About REM') !!}</p>
          <h1 class="h1">{!! __('One trusted partner for your whole property.') !!}</h1>
          <p class="lead">{!! __('Mission: take the operational weight of owning property off your shoulders.') !!}</p>
          
        </div>
        <div class="hero__visual"><figure class="ph ph--img "><img src="/assets/images/stock/team-table.webp" alt="{{ __('The REM team at work') }}" loading="lazy" width="904" height="520"><figcaption class="ph__tag">{!! __('IMAGE') !!}</figcaption></figure></div>
      </div>
    </section>
    <section class="sec sec--line">
      <div class="wrap story">
        <div><p class="eyebrow">{!! __('Our story') !!}</p><h2 class="h2">{!! __('Unlike agencies that stop at the sale, we cover the whole lifecycle.') !!}</h2></div>
        <div class="story__text">
          {{-- [VERIFY: placeholder story written for the design. Replace with REM's real founding story before launch.] --}}
          <p>{!! __('REM began with a small group of young people from Skopje who kept hearing the same story from friends and family abroad: a flat back home sitting empty, a relative stuck chasing repairs, a tenant nobody could reach.') !!}</p>
          <p>{!! __('They believed owning property in North Macedonia should feel as simple and honest as it does anywhere in Europe. So they set out to build the company they wished existed: one team that designs, furnishes, rents, cares for, cleans and sells a home, with one contact and prices published for everyone to see.') !!}</p>
          <p>{!! __('Today REM is a team of about 15 people, still driven by the same idea. Every flat is treated as if it were our own, every owner gets straight answers, and every guest should walk into a home they want to come back to.') !!}</p>
          <p class="story__vision">{!! __('Our vision: set the standard for frictionless real estate management in North Macedonia.') !!}</p>
        </div>
      </div>
    </section>
    <section class="sec" id="team">
      <div class="wrap">
        <p class="eyebrow">{!! __('The team') !!}</p>
        <h2 class="h2 sec__title">{!! __('The people behind REM') !!}</h2>
        <ul class="team">
          <li><div class="ph ph--light " role="img" aria-label="{{ __('PHOTO') }}">{!! __('<span>PHOTO</span>') !!}</div><b>{!! __('[Name]') !!}</b><span>{!! __('[Role]') !!}</span></li>
          <li><div class="ph ph--light " role="img" aria-label="{{ __('PHOTO') }}">{!! __('<span>PHOTO</span>') !!}</div><b>{!! __('[Name]') !!}</b><span>{!! __('[Role]') !!}</span></li>
          <li><div class="ph ph--light " role="img" aria-label="{{ __('PHOTO') }}">{!! __('<span>PHOTO</span>') !!}</div><b>{!! __('[Name]') !!}</b><span>{!! __('[Role]') !!}</span></li>
          <li><div class="ph ph--light " role="img" aria-label="{{ __('PHOTO') }}">{!! __('<span>PHOTO</span>') !!}</div><b>{!! __('[Name]') !!}</b><span>{!! __('[Role]') !!}</span></li>
          <li><div class="ph ph--light " role="img" aria-label="{{ __('PHOTO') }}">{!! __('<span>PHOTO</span>') !!}</div><b>{!! __('[Name]') !!}</b><span>{!! __('[Role]') !!}</span></li>
          <li><div class="ph ph--light " role="img" aria-label="{{ __('PHOTO') }}">{!! __('<span>PHOTO</span>') !!}</div><b>{!! __('[Name]') !!}</b><span>{!! __('[Role]') !!}</span></li>
          <li><div class="ph ph--light " role="img" aria-label="{{ __('PHOTO') }}">{!! __('<span>PHOTO</span>') !!}</div><b>{!! __('[Name]') !!}</b><span>{!! __('[Role]') !!}</span></li>
          <li><div class="ph ph--light " role="img" aria-label="{{ __('PHOTO') }}">{!! __('<span>PHOTO</span>') !!}</div><b>{!! __('[Name]') !!}</b><span>{!! __('[Role]') !!}</span></li>
        </ul>
      </div>
    </section>

    <section class="cta-band">
      <div class="wrap">
        <h2 class="h2">{!! __('Where would you like to start?') !!}</h2>
        <div class="cta-band__btns"><a class="btn btn--gold" href="{{ lurl('/for-owners') }}">{!! __('I own a property') !!}</a><a class="btn btn--ghost-light" href="{{ lurl('/find-a-property') }}">{!! __('I’m looking for a property') !!}</a><a class="btn btn--ghost-light" href="{{ lurl('/services') }}">{!! __('See services') !!}</a></div>
      </div>
    </section>

  </main>
  @include('partials.footer')
</body>
</html>
