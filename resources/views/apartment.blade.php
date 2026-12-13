<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{!! __('Apartment · REM Real Estate') !!}</title>
  <meta name="description" content="{{ __('Apartment details, photos, 3D tour, booking and house rules.') }}">
  <meta name="theme-color" content="#0E1A2B">
  <link rel="icon" type="image/png" href="/assets/images/brand/favicon.png">
  @vite(['resources/css/app.css', 'resources/css/pages.css', 'resources/js/apartment.js'])
  @include('partials.i18n')
</head>
<body data-page="find">
  <a class="skip-link" href="#main">{!! __('Skip to content') !!}</a>
  @include('partials.header')
  <main id="main">


    <nav class="crumb" aria-label="{{ __('Back') }}"><div class="wrap"><a class="crumb__back" href="{{ lurl('/find-a-property') }}" data-back>{!! __('← Back') !!}</a></div></nav>
    <section class="apt" id="apt" data-listing="{{ $slug ?? '' }}">
      <div class="wrap">
        <div class="apt__head">
          <div>
            <h1 class="h1 h1--m" id="apt-title">{!! __('Bright 2-bedroom apartment in Centar') !!}</h1>
            <p class="muted" id="apt-sub">{!! __('★ 4.8 · 32 reviews · Skopje, Centar · Managed by REM') !!}</p>
          </div>
          <div class="btn-row"><button type="button" class="btn btn--ghost-gold" id="apt-save" aria-pressed="false">{!! __('♡ Save') !!}</button><button type="button" class="btn btn--ghost-gold" id="apt-share">{!! __('Share') !!}</button></div>
        </div>
        <div class="gallery" id="apt-gallery">
          <figure class="gallery__main"><img alt="" id="apt-main"><button type="button" class="btn btn--navy gallery__tour" id="apt-tour">{!! __('▶ Start 3D tour') !!}</button></figure>
          <figure><img alt=""></figure><figure><img alt=""></figure><figure><img alt=""></figure><figure><img alt=""></figure>
        </div>
        <button type="button" class="btn btn--ghost-gold" id="apt-all">{!! __('Show all photos') !!}</button>

        <div class="apt__grid">
          <div class="apt__main">
            <ul class="tags" id="apt-tags"></ul>
            <h2 class="h2">{!! __('About this place') !!}</h2>
            <p class="muted" id="apt-about">{!! __('[Placeholder] Light-filled apartment on the 4th floor, two minutes from the main square. Professionally cleaned between every stay and looked after by the REM team.') !!}</p>
            <ul class="facts" id="apt-facts"></ul>
            <h2 class="h2">{!! __('What this place offers') !!}</h2>
            <ul class="offers"><li>{!! __('Kitchen') !!}</li><li>{!! __('Wi-Fi') !!}</li><li>{!! __('Air conditioning') !!}</li><li>{!! __('TV') !!}</li><li>{!! __('Washer') !!}</li><li>{!! __('Parking') !!}</li><li>{!! __('Workspace') !!}</li><li>{!! __('Lift') !!}</li></ul>
            <p class="note">[VERIFY: amenities per listing]</p>
            <h2 class="h2">{!! __('Location') !!}</h2>
            <div class="ph ph--light apt__map" role="img" aria-label="{{ __('MAP [MISSING: map embed]') }}">{!! __('<span>MAP [MISSING: map embed]</span>') !!}</div>
            <p class="muted" id="apt-loc"></p>
            <h2 class="h2" id="apt-rev-t">{!! __('★ 4.8 · 32 reviews') !!}</h2>
            <ul class="bars"><li>{!! __('<span>Cleanliness 4.9</span><i style="--v:.98"></i>') !!}</li><li>{!! __('<span>Communication 4.8</span><i style="--v:.96"></i>') !!}</li><li>{!! __('<span>Location 4.9</span><i style="--v:.98"></i>') !!}</li><li>{!! __('<span>Value 4.6</span><i style="--v:.92"></i>') !!}</li></ul>
            <ul class="reviews">
              <li><span class="reviews__av" aria-hidden="true"></span><b>{!! __('Guest name') !!}</b><small>{!! __('Month 2026 · ★★★★★') !!}</small><p>{!! __('[Placeholder review] Spotless flat, great location, and the REM team answered within minutes.') !!}</p></li>
              <li><span class="reviews__av" aria-hidden="true"></span><b>{!! __('Guest name') !!}</b><small>{!! __('Month 2026 · ★★★★★') !!}</small><p>{!! __('[Placeholder review] Spotless flat, great location, and the REM team answered within minutes.') !!}</p></li>
              <li><span class="reviews__av" aria-hidden="true"></span><b>{!! __('Guest name') !!}</b><small>{!! __('Month 2026 · ★★★★★') !!}</small><p>{!! __('[Placeholder review] Spotless flat, great location, and the REM team answered within minutes.') !!}</p></li>
              <li><span class="reviews__av" aria-hidden="true"></span><b>{!! __('Guest name') !!}</b><small>{!! __('Month 2026 · ★★★★★') !!}</small><p>{!! __('[Placeholder review] Spotless flat, great location, and the REM team answered within minutes.') !!}</p></li>
            </ul>
            <button type="button" class="btn btn--ghost-gold" id="apt-allrev">{!! __('Show all reviews') !!}</button>
            <h2 class="h2">{!! __('House rules') !!}</h2>
            <p class="muted">{!! __('Check-in after 14:00 · self check-in<br>Check-out before 11:00<br>No parties · no smoking') !!}</p>
          </div>
          <aside class="book-card" aria-label="{{ __('Booking') }}">
            <p class="book-card__p" id="apt-price">{!! __('€55 / night') !!}</p>
            <p class="muted" id="apt-rating">{!! __('★ 4.8 · 32 reviews') !!}</p>
            <div class="book-card__fields">
              <label><span id="apt-d1-l">{!! __('Check-in') !!}</span><input type="date" id="apt-d1"></label>
              <label><span id="apt-d2-l">{!! __('Check-out') !!}</span><input type="date" id="apt-d2"></label>
              <label class="book-card__full"><span>{!! __('Guests') !!}</span><select id="apt-guests"><option>1</option><option selected>2</option><option>3</option><option>4</option><option>5</option><option>6</option></select></label>
            </div>
            <a class="btn btn--navy" id="apt-reserve" href="{{ lurl('/book-a-call?i=seeker') }}">{!! __('Reserve') !!}</a>
            <a class="btn btn--ghost-gold" id="apt-viewing" href="{{ lurl('/book-a-call?i=seeker') }}">{!! __('Request a viewing') !!}</a>
            <a class="btn btn--abnb" id="apt-airbnb" href="https://www.airbnb.com/" target="_blank" rel="noopener"><svg class="abnb" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c-1.2 0-2 .9-2.8 2.6C7.6 9 5 14.3 4.5 15.6 3.6 18 5.2 20.5 7.6 20.5c1.6 0 3-1 4.4-2.6 1.4 1.6 2.8 2.6 4.4 2.6 2.4 0 4-2.5 3.1-4.9-.5-1.3-3.1-6.6-4.7-10C14 3.9 13.2 3 12 3zm0 13.6c-1.3-1.6-2.2-3.2-2.2-4.4 0-1.3.9-2.1 2.2-2.1s2.2.8 2.2 2.1c0 1.2-.9 2.8-2.2 4.4z"/></svg>{{ __('Book on Airbnb ↗') }}</a>
            <p class="note">{!! __('Managed by REM · one point of contact') !!}</p>
          </aside>
        </div>
      </div>
    </section>
    <section class="sec">
      <div class="wrap">
        <div class="similar__head"><h2 class="h2">{!! __('Similar places') !!}</h2><a class="btn btn--ghost-gold" href="{{ lurl('/find-a-property') }}">{!! __('← Back to all results') !!}</a></div>
        <ul class="cards" id="apt-similar" role="list"></ul>
      </div>
    </section>
    <dialog class="lightbox" id="apt-lightbox" aria-label="{{ __('All photos') }}"><form method="dialog"><button class="x" aria-label="{{ __('Close') }}">×</button></form><div class="lightbox__grid" id="apt-lightbox-grid"></div></dialog>

  </main>
  @include('partials.footer')
  @include('partials.tour')
</body>
</html>
