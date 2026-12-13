{{-- 3D tour overlay (used by Find a property and Apartment) --}}
<div class="veil" id="veil" aria-hidden="true"><span class="veil__line"><span class="veil__bar" id="veil-bar"></span></span></div>
<div class="tour" id="tour" role="dialog" aria-modal="true" aria-labelledby="tour-title" hidden>
  <canvas id="tour-canvas" aria-label="{{ __('3D walkthrough of the apartment') }}"></canvas>
  <div class="tour__top">
    <button type="button" class="btn btn--ghost-light" id="tour-exit">{!! __('<span aria-hidden="true">×</span> Exit tour') !!}</button>
    <p class="tour__title" id="tour-title">{!! __('3D tour') !!}</p>
    <a class="btn btn--gold" id="tour-viewing" href="{{ lurl('/book-a-call') }}">{!! __('Request a viewing') !!}</a>
  </div>
  <div class="tour__spots" id="tour-spots"></div>
  <p class="tour__hint" id="tour-hint">{!! __('Drag to look around · click a dot to move to that room <span class="kbd-only">· WASD to walk</span>') !!}</p>
  <div class="tour__plan" aria-label="{{ __('Floor plan') }}">
    <span class="label">{!! __('Floor plan') !!}</span>
    <svg id="tour-plan" viewBox="-2.6 -6.4 5.2 11" role="img" aria-label="Floor plan with your position"></svg>
  </div>
  <nav class="tour__rooms" id="tour-rooms" aria-label="{{ __('Rooms') }}"></nav>
  <a class="btn btn--light tour__back" id="tour-details" href="#">{!! __('Back to apartment details') !!}</a>
  <div class="info" id="info" role="dialog" aria-labelledby="info-t" hidden>
    <button type="button" class="x" aria-label="{{ __('Close') }}">×</button>
    <span class="label" id="info-k"></span>
    <h3 class="h3" id="info-t"></h3>
    <p id="info-b"></p>
  </div>
</div>
