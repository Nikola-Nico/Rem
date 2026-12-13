<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{!! __('Thank you · REM Real Estate') !!}</title>
  <meta name="description" content="{{ __('Thank you, we got your inquiry.') }}">
  <meta name="theme-color" content="#0E1A2B">
  <link rel="icon" type="image/png" href="/assets/images/brand/favicon.png">
  @vite(['resources/css/app.css', 'resources/css/pages.css', 'resources/js/site.js'])
  @include('partials.i18n')
</head>
<body data-page="thanks">
  <a class="skip-link" href="#main">{!! __('Skip to content') !!}</a>
  @include('partials.header')
  <main id="main">

    <section class="thanks">
      <div class="wrap">
        <span class="thanks__mark" aria-hidden="true">✓</span>
        <h1 class="h1 h1--m">{!! __('Thank you, we got your inquiry') !!}</h1>
        <p class="muted">{!! __('We’ll be in touch within [VERIFY: response time].') !!}</p>
        <div class="btn-row btn-row--c"><a class="btn btn--navy" href="{{ lurl('/') }}">{!! __('Back to home') !!}</a><a class="btn btn--ghost-gold" href="{{ lurl('/find-a-property') }}">{!! __('Browse properties') !!}</a><a class="btn btn--ghost-gold" href="{{ lurl('/services') }}">{!! __('Explore services') !!}</a></div>
      </div>
    </section>

  </main>
  @include('partials.footer')
</body>
</html>
