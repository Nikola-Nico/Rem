<?php

// Property data for the website's Find a property page (list, map, 3D building).
// Stateless: no session or cookies, so responses can be cached.

use App\Http\Controllers\Api\ListingController;
use Illuminate\Support\Facades\Route;

Route::get('/listings', [ListingController::class, 'index'])->name('api.listings.index');
Route::get('/units', [ListingController::class, 'units'])->name('api.units.index');
Route::get('/buildings', [ListingController::class, 'buildings'])->name('api.buildings.index');
