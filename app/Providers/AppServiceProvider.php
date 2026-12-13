<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // Sign-in tries: 5 a minute per form, email and IP (admin and investor counted apart).
        RateLimiter::for('login', fn (Request $r) => Limit::perMinute(5)
            ->by($r->path().'|'.strtolower((string) $r->input('email')).'|'.$r->ip()));

        // One-time password links: guessing tokens is pointless, but keep it calm.
        RateLimiter::for('invite', fn (Request $r) => Limit::perMinute(20)->by('invite|'.$r->ip()));
    }
}
