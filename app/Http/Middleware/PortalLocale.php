<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * REM Admin and REM Invest in English or Macedonian, as the person chose with the
 * EN / MK switch. Kept in the session and a cookie, separately per portal.
 */
class PortalLocale
{
    public const LOCALES = ['en', 'mk'];

    public static function key(string $portal): string
    {
        return "rem_{$portal}_locale";
    }

    public function handle(Request $request, Closure $next, string $portal): Response
    {
        $locale = $request->session()->get(self::key($portal)) ?? $request->cookie(self::key($portal));
        app()->setLocale(in_array($locale, self::LOCALES, true) ? $locale : 'en');

        return $next($request);
    }

    /** The EN / MK switch: remembers the choice, then goes back to the page it was clicked on (only pages of that portal). */
    public static function switchTo(Request $request, string $portal, string $locale, string $pages, string $home)
    {
        $request->session()->put(self::key($portal), $locale);
        cookie()->queue(self::key($portal), $locale, 60 * 24 * 365);

        $back = parse_url(url()->previous(), PHP_URL_PATH) ?: '';
        $same = parse_url(url()->previous(), PHP_URL_HOST) === $request->getHost();

        return redirect($same && preg_match($pages, $back) ? $back : $home);
    }
}
