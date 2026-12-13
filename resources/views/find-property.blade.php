<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{!! __('Find a property · REM') !!}</title>
  <meta name="description" content="{{ __('Find your next home or stay with REM in Skopje, Ohrid and Bitola. Search short stays, long-term rentals and homes for sale, or pick your flat straight from a 3D building and step inside.') }}">
  <meta name="theme-color" content="#0E1A2B">
  <link rel="icon" type="image/png" href="/assets/images/brand/favicon.png">
  @vite(['resources/css/app.css', 'resources/js/app.js'])
  @include('partials.i18n')
</head>
{{-- Endpoints: point these at routes/api.php once the data lives in the database. --}}
<body data-page="find" data-listings-endpoint="{{ route('api.listings.index') }}" data-units-endpoint="{{ route('api.units.index') }}" data-buildings-endpoint="{{ route('api.buildings.index') }}">
  <a class="skip-link" href="#results">{!! __('Skip to results') !!}</a>

  @include('partials.header')

  <main id="main">
    {{-- ============================================================ SEARCH BAND --}}
    <section class="band band--photo" aria-labelledby="page-title">
      <img class="band__bg" src="/assets/images/stock/facade-balconies.webp" alt="" width="1600" height="1067">
      <div class="wrap">
        <p class="eyebrow" id="view-eyebrow">{!! __('Find a property') !!}</p>
        <h1 class="h1" id="page-title">{!! __('Find your next home or stay') !!}</h1>

        <div class="modes" role="radiogroup" aria-label="{{ __('What are you looking for?') }}">
          <label class="pill"><input type="radio" name="mode" value="short"><span>{!! __('Short stay') !!}</span></label>
          <label class="pill"><input type="radio" name="mode" value="long" checked><span>{!! __('Rent long-term') !!}</span></label>
          <label class="pill"><input type="radio" name="mode" value="buy"><span>{!! __('Buy') !!}</span></label>
        </div>

        <form class="searchbar" id="searchbar" role="search" aria-label="{{ __('Search properties') }}">
          <label class="searchbar__f">
            <span class="searchbar__l">{!! __('Where') !!}</span>
            <select id="f-where" name="where"><option value="">{!! __('Skopje, Ohrid, Bitola…') !!}</option></select>
          </label>
          <label class="searchbar__f" id="dates-field">
            <span class="searchbar__l" id="dates-label">{!! __('Check-in / move-in') !!}</span>
            <input type="date" id="f-date" name="date" aria-label="{{ __('Check-in or move-in date') }}">
          </label>
          <div class="searchbar__f">
            <span class="searchbar__l" id="guests-label">{!! __('Guests') !!}</span>
            <div class="stepper" role="group" aria-labelledby="guests-label">
              <button type="button" data-step="-1" aria-label="{{ __('Fewer') }}">−</button>
              <output id="guests-out">{!! __('2 guests') !!}</output>
              <button type="button" data-step="1" aria-label="{{ __('More') }}">+</button>
            </div>
          </div>
          <label class="searchbar__f">
            <span class="searchbar__l">{!! __('Price') !!}</span>
            <select id="f-pricecap" name="pricecap"><option value="">{!! __('Any price') !!}</option></select>
          </label>
          <button class="btn btn--navy searchbar__go" type="submit">
            <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg>
            Search
          </button>
        </form>
      </div>
    </section>

    {{-- ============================================================ FILTER CHIPS + VIEW SWITCH --}}
    <section class="wrap toolbar" aria-label="{{ __('Filters and views') }}">
      <div class="chips" role="group" aria-label="{{ __('Quick filters') }}">
        <button type="button" class="chip chip--dark" id="open-filters" aria-haspopup="dialog">
          <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>{{ __('All filters') }} <span class="chip__n" id="filters-n" hidden></span>
        </button>
        <button type="button" class="chip" data-pop="price" aria-haspopup="true" aria-expanded="false">{!! __('Price') !!}</button>
        <button type="button" class="chip" data-pop="beds" aria-haspopup="true" aria-expanded="false">{!! __('Bedrooms') !!}</button>
        <button type="button" class="chip" data-toggle="furnished" aria-pressed="false">{!! __('Furnished') !!}</button>
        <button type="button" class="chip" data-toggle="petFriendly" aria-pressed="false">{!! __('Pet friendly') !!}</button>
        <button type="button" class="chip" data-toggle="parking" aria-pressed="false">{!! __('Parking') !!}</button>
        <button type="button" class="chip" data-toggle="balcony" aria-pressed="false">{!! __('Balcony') !!}</button>
        <button type="button" class="chip" data-toggle="selfCheckin" aria-pressed="false">{!! __('Self check-in') !!}</button>
        <button type="button" class="chip" data-toggle="tour3d" aria-pressed="false">{!! __('3D tour available') !!}</button>

        <div class="pop" id="pop-price" role="dialog" aria-label="{{ __('Price') }}" hidden>
          <span class="label">{!! __('Price range') !!}</span>
          <div class="range">
            <input type="range" id="f-min" aria-label="{{ __('Minimum price') }}">
            <input type="range" id="f-max" aria-label="{{ __('Maximum price') }}">
            <span class="range__track"><span class="range__fill"></span></span>
          </div>
          <output class="range__out" id="price-out"></output>
        </div>
        <div class="pop" id="pop-beds" role="dialog" aria-label="{{ __('Bedrooms') }}" hidden>
          <span class="label">{!! __('Bedrooms') !!}</span>
          <div class="seg" data-beds></div>
        </div>
      </div>

      <div class="toolbar__row">
        <p class="count" id="results-count" aria-live="polite">{!! __('Loading properties…') !!}</p>
        <div class="views" role="tablist" aria-label="{{ __('View') }}">
          <button role="tab" id="tab-list" aria-controls="view-list" aria-selected="true" data-view="list"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg>{{ __('List') }}</button>
          <button role="tab" id="tab-map" aria-controls="view-map" aria-selected="false" data-view="map"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6-5.2-6-10a6 6 0 0 1 12 0c0 4.8-6 10-6 10z"/><circle cx="12" cy="11" r="2"/></svg>{{ __('Map') }}</button>
          <button role="tab" id="tab-building" aria-controls="view-building" aria-selected="false" data-view="building"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="3" width="12" height="18"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/></svg>{{ __('Building') }}</button>
        </div>
        <label class="sort">{!! __('Sort:') !!}
          <select id="f-sort">
            <option value="recommended">{!! __('Recommended') !!}</option>
            <option value="price-asc">{!! __('Price, low to high') !!}</option>
            <option value="price-desc">{!! __('Price, high to low') !!}</option>
            <option value="rating">{!! __('Top rated') !!}</option>
            <option value="newest">{!! __('Newest') !!}</option>
          </select>
        </label>
      </div>
    </section>

    <div id="results" tabindex="-1">
      {{-- ============================================================ LIST VIEW --}}
      <section class="wrap view" id="view-list" role="tabpanel" aria-labelledby="tab-list">
        <div class="promo">
          <span class="promo__mark" aria-hidden="true"></span>
          <div class="promo__txt">
            {!! __('<strong>New: explore a building in 3D</strong> <span>Hover over the flats, see what\'s free, click to step inside.</span>') !!}
          </div>
          <button type="button" class="btn btn--navy" data-view="building">{!! __('Open building view →') !!}</button>
        </div>
        <ul class="cards" id="cards" role="list"></ul>
        <p class="empty" id="list-empty" hidden>{!! __('Nothing matches these filters yet. Try another area or a wider price range.') !!}</p>
        <nav class="pager" id="pager" aria-label="{{ __('Result pages') }}"></nav>
      </section>

      {{-- ============================================================ MAP VIEW --}}
      <section class="wrap view view--map" id="view-map" role="tabpanel" aria-labelledby="tab-map" hidden>
        <div class="map">
          <div class="map__tabs" role="group" aria-label="{{ __('City') }}">
            <button type="button" data-city="Skopje" aria-pressed="true">{!! __('Skopje') !!}</button>
            <button type="button" data-city="Ohrid" aria-pressed="false">{!! __('Ohrid') !!}</button>
            <button type="button" data-city="Bitola" aria-pressed="false">{!! __('Bitola') !!}</button>
          </div>
          <svg class="map__svg" id="map-svg" viewBox="0 0 1000 700" role="img" aria-label="Map of properties"></svg>
          <div class="map__pins" id="map-pins"></div>
          <p class="map__note">{!! __('Schematic map, not to scale') !!}</p>
        </div>
        <ul class="map__list" id="map-list" role="list" aria-label="{{ __('Properties on the map') }}"></ul>
      </section>

      {{-- ============================================================ BUILDING VIEW --}}
      <section class="view view--building" id="view-building" role="tabpanel" aria-labelledby="tab-building" hidden>
        <div class="wrap">
          <div class="bhead">
            <h2 class="h2">{!! __('Pick your flat straight from the building') !!}</h2>
            <div class="bchips" role="radiogroup" aria-label="{{ __('Building') }}" id="building-chips"></div>
          </div>

          <div class="bgrid">
            {{-- Filters panel --}}
            <aside class="panel bfilters" aria-label="{{ __('Building filters') }}">
              <h3 class="h3">{!! __('Filters') !!}</h3>
              <span class="label">{!! __('Type') !!}</span>
              <div class="seg seg--wrap" data-mode-mirror></div>
              <span class="label">{!! __('Bedrooms') !!}</span>
              <div class="seg" data-beds></div>
              <span class="label" id="bmax-label">{!! __('Max price') !!}</span>
              <div class="range range--single"><input type="range" id="f-bmax" aria-labelledby="bmax-label"><span class="range__track"><span class="range__fill"></span></span></div>
              <output class="range__out" id="bmax-out"></output>
              <span class="label">{!! __('Extras') !!}</span>
              <div class="seg seg--wrap">
                <button type="button" class="chip" data-toggle="balcony" aria-pressed="false">{!! __('Balcony') !!}</button>
                <button type="button" class="chip" data-toggle="parking" aria-pressed="false">{!! __('Parking') !!}</button>
              </div>
              <p class="bfilters__n" id="b-match-n" aria-live="polite"></p>
              <button type="button" class="btn btn--ghost" id="b-as-list">{!! __('Show these as a list') !!}</button>
            </aside>

            {{-- 3D stage --}}
            <div class="stage" id="stage">
              <p class="stage__hint label">{!! __('Drag to rotate · scroll to zoom · click a lit flat to step inside') !!}</p>
              <canvas id="tower-canvas" aria-label="{{ __('3D model of the building. Lit flats are free.') }}" role="img"></canvas>
              <div class="stage__ctrl" role="group" aria-label="{{ __('3D view controls') }}">
                <button type="button" data-ctrl="in" aria-label="{{ __('Zoom in') }}">+</button>
                <button type="button" data-ctrl="out" aria-label="{{ __('Zoom out') }}">−</button>
                <button type="button" data-ctrl="reset" aria-label="{{ __('Reset view') }}">⟲</button>
                <button type="button" data-ctrl="full" aria-label="{{ __('Full screen') }}">⤢</button>
              </div>
              <div class="stage__loading" id="stage-loading">{!! __('<span class="veil__line"><span class="veil__bar" id="stage-bar"></span></span><span class="label">Loading the building</span>') !!}</div>
              <div class="stage__fallback" id="stage-fallback" hidden>
                <img src="/assets/images/tower-night-mono.webp" alt="{{ __('The REM building at night') }}" width="512" height="768">
                <p>{!! __('Pick a floor, then a flat on the floor plan below.') !!}</p>
                <button type="button" class="btn btn--ghost" id="load-3d">{!! __('Load the 3D building anyway') !!}</button>
              </div>
              <article class="hovercard" id="hovercard" hidden aria-live="polite">
                <img class="hovercard__img" alt="" width="320" height="200">
                <h4 class="hovercard__t"></h4>
                <p class="hovercard__m"></p>
                <p class="hovercard__p"></p>
                <p class="hovercard__r"></p>
                <a class="btn btn--navy hovercard__view" href="#">{!! __('View apartment →') !!}</a>
                <button type="button" class="btn btn--ghost hovercard__tour">{!! __('▶ Step inside (3D tour)') !!}</button>
              </article>
              <span class="hoverline" id="hoverline" hidden></span>
            </div>

            {{-- Floors --}}
            <aside class="bfloors" aria-label="{{ __('Floors') }}">
              <h3 class="h3">{!! __('Floors') !!}</h3>
              <p class="label">{!! __('Click a floor to isolate it') !!}</p>
              <ol class="floors" id="floors" role="list"></ol>
            </aside>
          </div>

          <ul class="legend" aria-label="{{ __('Legend') }}">
            <li>{!! __('<span class="sw sw--free"></span>Available') !!}</li>
            <li>{!! __('<span class="sw sw--match"></span>Matches your filters') !!}</li>
            <li>{!! __('<span class="sw sw--taken"></span>Taken / sold') !!}</li>
            <li>{!! __('<span class="sw sw--hover"></span>Hovered') !!}</li>
          </ul>

          <div class="bbottom">
            <div>
              <p class="eyebrow" id="plan-title">{!! __('Floor plan') !!}</p>
              <div class="plan" id="plan" role="group" aria-labelledby="plan-title"></div>
              <p class="note">{!! __('Schematic floor plan [MISSING: real floor plans per building]') !!}</p>
            </div>
            <div>
              <h3 class="h2" id="b-list-title">{!! __('Flats that match your filters') !!}</h3>
              <ul class="blist" id="b-list" role="list"></ul>
            </div>
          </div>
        </div>
      </section>
    </div>

    {{-- ============================================================ OWNERS BAND --}}
    <section class="owners owners--photo" aria-labelledby="owners-title">
      <img class="owners__bg" src="/assets/images/stock/cozy-room.webp" alt="" loading="lazy" width="1600" height="1067">
      <div class="wrap">
        <div class="owners__card">
          <h2 class="h2" id="owners-title">{!! __('Own a property instead?') !!}</h2>
          <p>{!! __('See how REM rents, furnishes, cares for and sells it.') !!}</p>
          <a class="btn btn--gold" href="{{ lurl('/for-owners') }}">{!! __('For owners →') !!}</a>
        </div>
      </div>
    </section>
  </main>

  @include('partials.footer')

  {{-- ============================================================ ALL FILTERS DRAWER --}}
  <dialog class="drawer" id="drawer" aria-labelledby="drawer-title">
    <form method="dialog" class="drawer__in">
      <div class="drawer__head">
        <h2 class="h2" id="drawer-title">{!! __('All filters') !!}</h2>
        <button class="x" value="close" aria-label="{{ __('Close') }}">×</button>
      </div>
      <span class="label">{!! __('Bedrooms') !!}</span>
      <div class="seg" data-beds></div>
      <span class="label">{!! __('Minimum size') !!}</span>
      <div class="range range--single"><input type="range" id="f-size" min="0" max="130" step="5" value="0" aria-label="{{ __('Minimum size') }}"><span class="range__track"><span class="range__fill"></span></span></div>
      <output class="range__out" id="size-out">{!! __('Any size') !!}</output>
      <span class="label">{!! __('Features') !!}</span>
      <div class="seg seg--wrap">
        <button type="button" class="chip" data-toggle="furnished" aria-pressed="false">{!! __('Furnished') !!}</button>
        <button type="button" class="chip" data-toggle="petFriendly" aria-pressed="false">{!! __('Pet friendly') !!}</button>
        <button type="button" class="chip" data-toggle="parking" aria-pressed="false">{!! __('Parking') !!}</button>
        <button type="button" class="chip" data-toggle="balcony" aria-pressed="false">{!! __('Balcony') !!}</button>
        <button type="button" class="chip" data-toggle="selfCheckin" aria-pressed="false">{!! __('Self check-in') !!}</button>
        <button type="button" class="chip" data-toggle="tour3d" aria-pressed="false">{!! __('3D tour available') !!}</button>
      </div>
      <div class="drawer__foot">
        <button type="button" class="link" id="reset-filters">{!! __('Clear all') !!}</button>
        <button class="btn btn--navy" value="close" id="drawer-apply">{!! __('Show results') !!}</button>
      </div>
    </form>
  </dialog>

  @include('partials.tour')
</body>
</html>
