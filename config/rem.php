<?php

// REM Invest + REM Admin settings. Every figure here is simulated demo data
// from the REM Invest video. [VERIFY: real categories and historical returns]
return [

    // Shows the "Reset sample data" button on the admin page. Turn off in production.
    'demo' => (bool) env('REM_DEMO', env('APP_ENV') !== 'production'),

    // First REM team login, created by `php artisan db:seed`.
    'admin' => [
        'name' => env('REM_ADMIN_NAME', 'REM team'),
        'email' => env('REM_ADMIN_EMAIL', 'admin@rem.mk'),
        'password' => env('REM_ADMIN_PASSWORD'),
    ],

    // Where "Book a call" requests from the website are emailed (they are also in REM Admin).
    'inquiries_to' => env('REM_INQUIRIES_TO', 'info@rem.mk'),

    // How long a first-time / new-password link stays valid.
    'invite_days' => (int) env('REM_INVITE_DAYS', 7),

    'categories' => [
        ['id' => 'rent-sell', 'name' => 'Buying property to rent and sell', 'short' => 'Property', 'ret' => 18.4, 'ico' => '<path d="M4 20V9l8-5 8 5v11M9 20v-6h6v6"/>'],
        ['id' => 'renovate', 'name' => 'Buying to renovate', 'short' => 'Renovation', 'ret' => 28.6, 'ico' => '<path d="M4 5h11v4H4zM15 7h4v5h-8v3M11 15v5"/>'],
        ['id' => 'stocks', 'name' => 'Stocks', 'short' => 'Stocks', 'ret' => 11.2, 'ico' => '<path d="M4 19l5-6 4 3 7-9M4 4v16h16"/>'],
        ['id' => 'business', 'name' => 'Businesses', 'short' => 'Businesses', 'ret' => 22.1, 'ico' => '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 12h18"/>'],
        ['id' => 'build', 'name' => 'Construction', 'short' => 'Construction', 'ret' => 31.5, 'ico' => '<path d="M3 20h18M5 20V10l7-5 7 5v10M9 20v-5h6v5M12 5V3"/>'],
        ['id' => 'furnish', 'name' => 'Furnishing flats to rent out', 'short' => 'Furnishing', 'ret' => 24.8, 'ico' => '<path d="M4 13V9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4M3 13h18v4H3zM5 17v2M19 17v2"/>'],
    ],
];
