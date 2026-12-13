<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Sets the website language from the route group: English at /, Macedonian at /mk. */
class SetLocale
{
    public function handle(Request $request, Closure $next, string $locale = 'en'): Response
    {
        app()->setLocale($locale);

        return $next($request);
    }
}
