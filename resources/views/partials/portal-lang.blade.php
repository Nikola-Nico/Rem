{{-- EN / MK switch for REM Admin and REM Invest. $route: admin.language or invest.language --}}
<nav class="adm-lang" aria-label="{{ __('Language') }}">@foreach (['en' => 'EN', 'mk' => 'MK'] as $code => $label)<a href="{{ route($route, $code) }}" lang="{{ $code }}" @if (app()->getLocale() === $code) aria-current="true" @endif>{{ $label }}</a>@endforeach</nav>
