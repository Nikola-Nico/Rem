<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Serves listings, units and buildings for the Find a property page.
 *
 * Today it reads the same JSON files the static build uses, so switching the
 * front end from /data/listings.json to /api/listings changes nothing visible.
 * When listings move to the database, replace the body of index() with the
 * Eloquent example below and keep the response shape:
 *   { "listings": [ { id, title, city, area, building?, unit?, mode, price,
 *                     bedrooms, size, guests, rating, reviews, features[],
 *                     furnished, balcony, parking, petFriendly, selfCheckin,
 *                     tour3d, listedAt, images[], alt } ] }
 * mode is 'short' (EUR / night), 'long' (EUR / month) or 'buy' (EUR).
 * building + unit link a listing to a flat in units.json (3D building + tour).
 */
class ListingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $data = $this->readJson('data/listings.json');
        $listings = collect($data['listings'] ?? []);

        // Optional server-side filters. The front end filters on its own,
        // so these are only needed if you later paginate on the server.
        $listings = $listings
            ->when($request->filled('mode'), fn ($c) => $c->where('mode', $request->string('mode')->toString()))
            ->when($request->filled('city'), fn ($c) => $c->where('city', $request->string('city')->toString()))
            ->when($request->filled('area'), fn ($c) => $c->where('area', $request->string('area')->toString()))
            ->when($request->filled('min_price'), fn ($c) => $c->where('price', '>=', (int) $request->input('min_price')))
            ->when($request->filled('max_price'), fn ($c) => $c->where('price', '<=', (int) $request->input('max_price')))
            ->when($request->filled('bedrooms'), fn ($c) => $c->where('bedrooms', '>=', (int) $request->input('bedrooms')))
            ->when($request->filled('min_size'), fn ($c) => $c->where('size', '>=', (int) $request->input('min_size')))
            ->when($request->filled('furnished'), fn ($c) => $c->where('furnished', $request->boolean('furnished')))
            ->when($request->filled('tour3d'), fn ($c) => $c->where('tour3d', $request->boolean('tour3d')))
            ->values();

        return response()->json(['listings' => $listings])
            ->header('Cache-Control', 'public, max-age=300');

        /* Eloquent version (example):
        $listings = \App\Models\Listing::query()
            ->where('status', 'available')
            ->latest('listed_at')
            ->get()
            ->map(fn ($l) => [
                'id'        => $l->slug,
                'title'     => $l->title,
                'area'      => $l->area,
                'city'      => $l->city,
                'address'   => $l->address,
                'mode'      => $l->mode,          // 'short' | 'long' | 'buy'
                'price'     => $l->price,         // EUR per night / per month / total
                'bedrooms'  => $l->bedrooms,      // 0 = studio
                'size'      => $l->size_m2,
                'furnished' => (bool) $l->furnished,
                'listedAt'  => $l->listed_at->toDateString(),
                'images'    => $l->photos->pluck('url'),
                'alt'       => $l->image_alt,
                'building'  => $l->building_code, // e.g. "A"
                'unit'      => $l->unit_code,     // e.g. "7B": opens the 3D building + tour
                'tour3d'    => (bool) $l->unit_code,
                // plus guests, rating, reviews, features[], balcony, parking,
                // petFriendly, selfCheckin
            ]);
        return response()->json(['listings' => $listings]);
        */
    }

    /** Flats shown on the 3D building: { units: [ { id, building, floor, column, bedrooms, size, mode, price, status, ... } ] } */
    public function units(Request $request): JsonResponse
    {
        $data = $this->readJson('data/units.json');
        if ($request->filled('building')) {
            $data['units'] = array_values(array_filter($data['units'], fn ($u) => $u['building'] === $request->string('building')->toString()));
        }

        return response()->json($data)->header('Cache-Control', 'public, max-age=60');
    }

    /** Buildings for the building chips: { buildings: [ { id, name, area, city, floors, columns[], image } ] } */
    public function buildings(): JsonResponse
    {
        return response()->json($this->readJson('data/buildings.json'))
            ->header('Cache-Control', 'public, max-age=3600');
    }

    private function readJson(string $publicPath): array
    {
        $path = public_path($publicPath);
        abort_unless(is_file($path), 404);

        return json_decode(file_get_contents($path), true, 512, JSON_THROW_ON_ERROR);
    }
}
