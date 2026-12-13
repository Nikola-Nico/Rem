{{-- Site header (LoFi / Nav). The active link is marked by resources/js/nav.js from <body data-page>. --}}
<header class="header">
  <div class="wrap header__in">
    <a href="{{ lurl('/') }}" class="wordmark" aria-label="{{ __('REM home') }}"><img class="logo" src="/assets/images/brand/rem-logo-navy.png" alt="{{ __('REM') }}" width="943" height="366"></a>
    <nav class="nav" aria-label="{{ __('Main') }}">
      <a href="{{ lurl('/') }}" data-nav="home">{!! __('Home') !!}</a>
      <a href="{{ lurl('/for-owners') }}" data-nav="owners">{!! __('For owners') !!}</a>
      <a href="{{ lurl('/find-a-property') }}" data-nav="find">{!! __('Find a property') !!}</a>
      <a href="{{ lurl('/services') }}" data-nav="services">{!! __('Services') !!}</a>
      <a href="{{ lurl('/investors') }}" data-nav="investors">{!! __('Investors') !!}</a>
      <a href="{{ lurl('/about') }}" data-nav="about">{!! __('About') !!}</a>
    </nav>
    <div class="header__right">
      <label class="lang"><span class="visually-hidden">{!! __('Language') !!}</span>
        <select aria-label="{{ __('Language') }}" data-lang-switch>@foreach (['en' => 'EN', 'mk' => 'MK'] as $code => $label)<option value="{{ alt_url($code) }}" lang="{{ $code }}" @selected(app()->getLocale() === $code)>{{ $label }}</option>@endforeach</select>
      </label>
      <a class="btn btn--gold" href="{{ lurl('/book-a-call') }}" data-nav="book">{!! __('Book a call') !!}</a>
    </div>
  </div>
</header>
