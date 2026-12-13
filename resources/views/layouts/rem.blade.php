<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>@yield('title')</title>
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#0E1A2B">
  <meta name="csrf-token" content="{{ csrf_token() }}">
  <link rel="icon" type="image/png" href="{{ asset('brand/favicon.png') }}">
  @isset($boot)
  <script>window.REM = {{ Js::from($boot + ['categories' => config('rem.categories'), 'demo' => config('rem.demo')]) }};</script>
  @endisset
  @if (! empty($i18n) && app()->getLocale() !== 'en' && is_file($dict = lang_path('js/'.$i18n.'-'.app()->getLocale().'.json')))
  <script>window.REM_I18N = {{ Js::from(json_decode(file_get_contents($dict), true)) }};</script>
  @endif
  @vite($entry)
</head>
<body class="@yield('body')">
@yield('content')
</body>
</html>
