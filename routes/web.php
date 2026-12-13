<?php

use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\InvestAuthController;
use App\Http\Controllers\InquiryController;
use App\Http\Controllers\InvestController;
use App\Http\Middleware\PortalLocale;
use App\Http\Middleware\SetLocale;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// One app, three parts:
//   /          the REM website (public)
//   /invest    REM Invest, the private investor portal
//   /admin     REM Admin, for the REM team

// ---------------------------------------------------------------- REM website
// Every page in English at /… and in Macedonian at /mk/… (routes named mk.*).
$website = function () {
    Route::view('/', 'home')->name('home');
    Route::view('/for-owners', 'for-owners')->name('for-owners');
    Route::view('/find-a-property', 'find-property')->name('find-property');
    Route::view('/services', 'services')->name('services');
    Route::get('/services/{slug}', fn (string $slug) => view("services.$slug"))
        ->whereIn('slug', ['3d-rendering', 'furnishing-renovation', 'short-term-rental', 'long-term-management', 'empty-property-care', 'cleaning', 'buying-selling'])
        ->name('services.show');
    Route::view('/investors', 'investors')->name('investors');
    Route::view('/about', 'about')->name('about');
    Route::view('/book-a-call', 'book-a-call')->name('book-a-call');
    Route::post('/book-a-call', [InquiryController::class, 'store'])->name('inquiry.store')->middleware('throttle:10,1');
    Route::view('/thank-you', 'thank-you')->name('thank-you');
    Route::get('/apartments/{slug}', fn (string $slug) => view('apartment', ['slug' => $slug]))
        ->where('slug', '[A-Za-z0-9-]+')->name('apartments.show');
};
Route::middleware(SetLocale::class.':en')->group($website);
Route::prefix('mk')->name('mk.')->middleware(SetLocale::class.':mk')->group($website);

// ---------------------------------------------------------------- REM Invest
// REM sends a one-time link; the investor sets a password there, then signs in
// with email + password.
Route::prefix('invest')->middleware(PortalLocale::class.':invest')->group(function () {
    // EN / MK switch, on the sign-in pages and in the portal
    Route::get('/language/{locale}', fn (Request $request, string $locale) => PortalLocale::switchTo($request, 'invest', $locale, '#^/invest(/login|/invite/[A-Za-z0-9]+)?/?$#', route('invest')))
        ->whereIn('locale', PortalLocale::LOCALES)->name('invest.language');

    Route::middleware('throttle:invite')->group(function () {
        Route::get('/invite/{token}', [InvestAuthController::class, 'invite'])->name('invest.invite');
        Route::post('/invite/{token}', [InvestAuthController::class, 'accept']);
    });

    Route::middleware('guest:investor')->group(function () {
        Route::get('/login', [InvestAuthController::class, 'show'])->name('login');
        Route::post('/login', [InvestAuthController::class, 'login'])->middleware('throttle:login');
    });

    Route::middleware('auth:investor')->group(function () {
        Route::get('/', [InvestController::class, 'show'])->name('invest');
        Route::post('/logout', [InvestAuthController::class, 'logout'])->name('logout');
        Route::get('/api/me', [InvestController::class, 'state']);
        Route::patch('/api/me', [InvestController::class, 'update']);
        Route::post('/api/me/confirm', [InvestController::class, 'confirm']);
        Route::post('/api/me/change', [InvestController::class, 'requestChange']);
        Route::delete('/api/me/change', [InvestController::class, 'withdrawChange']);
    });
});

// ---------------------------------------------------------------- REM Admin
Route::prefix('admin')->middleware(PortalLocale::class.':admin')->group(function () {
    // EN / MK switch, on the sign-in page and in the panel
    Route::get('/language/{locale}', fn (Request $request, string $locale) => PortalLocale::switchTo($request, 'admin', $locale, '#^/admin(/login)?/?$#', route('admin')))
        ->whereIn('locale', PortalLocale::LOCALES)->name('admin.language');

    Route::middleware('guest')->group(function () {
        Route::get('/login', [AuthController::class, 'show'])->name('admin.login');
        Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');
    });

    Route::middleware('auth')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout'])->name('admin.logout');
        Route::get('/', [AdminController::class, 'show'])->name('admin');

        Route::prefix('api')->group(function () {
            Route::get('/state', [AdminController::class, 'state']);
            Route::post('/investors', [AdminController::class, 'store']);
            Route::delete('/investors/{investor}', [AdminController::class, 'destroy']);
            Route::post('/investors/{investor}/funds', [AdminController::class, 'addFunds']);
            Route::post('/investors/{investor}/invite', [AdminController::class, 'invite']);
            Route::post('/investors/{investor}/approve', [AdminController::class, 'approve'])->withTrashed();
            Route::post('/investors/{investor}/release', [AdminController::class, 'release'])->withTrashed();
            Route::post('/investors/{investor}/keep', [AdminController::class, 'keepLocked'])->withTrashed();
            Route::post('/projects/{project}/finish', [AdminController::class, 'finish']);
            Route::patch('/inquiries/{inquiry}', [AdminController::class, 'inquiryStatus']);
            Route::post('/reset', [AdminController::class, 'reset']);
        });
    });
});
