{{-- Website languages: alternate links for search engines, and the script texts for this language. --}}
  <link rel="alternate" hreflang="en" href="{{ alt_url('en') }}">
  <link rel="alternate" hreflang="mk" href="{{ alt_url('mk') }}">
  <link rel="alternate" hreflang="x-default" href="{{ alt_url('en') }}">
@if (app()->getLocale() !== 'en' && is_file(lang_path('js/'.app()->getLocale().'.json')))
  <script>window.REM_I18N = {{ Js::from(json_decode(file_get_contents(lang_path('js/'.app()->getLocale().'.json')), true)) }};</script>
@endif
