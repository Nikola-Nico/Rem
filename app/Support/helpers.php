<?php

// Website languages: English at /, Macedonian at /mk/...

if (! function_exists('lurl')) {
    /** A website path in the current language: lurl('/services') is /mk/services on Macedonian pages. */
    function lurl(string $path = '/', ?string $locale = null): string
    {
        $locale ??= app()->getLocale();
        if ($locale === 'en') {
            return $path;
        }

        return '/'.$locale.($path === '/' ? '' : (str_starts_with($path, '/?') || str_starts_with($path, '/#') ? substr($path, 1) : $path));
    }
}

if (! function_exists('lroute')) {
    /** A named website route in the current language (Macedonian routes are named mk.*). */
    function lroute(string $name, mixed $parameters = []): string
    {
        $locale = app()->getLocale();

        return route($locale === 'en' ? $name : "$locale.$name", $parameters);
    }
}

if (! function_exists('alt_url')) {
    /** The page being viewed, in another language (for the language switch and hreflang). */
    function alt_url(string $locale): string
    {
        $path = '/'.ltrim(preg_replace('#^/?mk(?=/|$)#', '', request()->getPathInfo()), '/');
        $query = request()->getQueryString();

        return url(lurl($path, $locale)).($query ? "?$query" : '');
    }
}
