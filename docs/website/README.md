# REM website (Three.js + Vite, Laravel-ready)

Every page from the low-fidelity wireframes, in one code base and one navy/gold palette:

| Page | Laravel route | Blade view | Preview file |
|---|---|---|---|
| Home (Version 1, 3D building playground) | `/` | `home` | `index.html` |
| For owners | `/for-owners` | `for-owners` | `for-owners.html` |
| Find a property (list, map, 3D building, 3D tour) | `/find-a-property` | `find-property` | `find-a-property.html` |
| Apartment | `/apartments/{id}` | `apartment` | `apartment.html#{id}` |
| Services | `/services` | `services` | `services.html` |
| 7 service pages | `/services/{slug}` | `services/{slug}` | `service-{slug}.html` |
| Investors (with calculator) | `/investors` | `investors` | `investors.html` |
| About | `/about` | `about` | `about.html` |
| Book a call (form, POST `/book-a-call`) | `/book-a-call` | `book-a-call` | `book-a-call.html` |
| Thank you | `/thank-you` | `thank-you` | `thank-you.html` |

Service slugs: `3d-rendering`, `furnishing-renovation`, `short-term-rental`, `long-term-management`, `empty-property-care`, `cleaning`, `buying-selling`.

Shared pieces: `resources/views/partials/header|footer|tour.blade.php`, `resources/css/pages.css` (all non-Find layouts), `resources/js/site.js` (nav, Home playground + listings preview, calculators, the inquiry form), `resources/js/apartment.js`, `resources/js/routes.js` (Laravel path ⇄ preview file).

**How the pages are made.** `scripts/make-pages.mjs` writes every Blade view except `find-property.blade.php` from the wireframe copy (service names, prices, steps, FAQs live in its `SERVICES` array). Either edit that script and run `node scripts/make-pages.mjs`, or stop using it and edit the Blade views directly. `scripts/make-preview.mjs` then turns the Blade views into the static `*.html` preview files (never edit those). `scripts/make-artifact.mjs` builds a relative-path copy into `dist-artifact/`.

**Laravel extras.** `routes/web.example.php` has every route. `app/Http/Controllers/InquiryController.php` validates the Book a call form and redirects to Thank you ([MISSING: email/CRM delivery]). `laravel/vite.config.js` lists all five entries.

---

# Find a property page (details)


The "Find a property" page from the low-fidelity wireframe, built as a working page:

- **Search band**: Short stay / Rent long-term / Buy, where, date, guests, price.
- **Filter chips**: Price and Bedrooms popovers, feature toggles, and an "All filters" drawer.
- **List / Map / Building switch**: one filter state drives all three views. The URL hash keeps the view (`#list`, `#map`, `#building`).
- **List view**: 4-column cards with tag, save heart, photo dots, rating, features and price, plus pagination (12 per page) and sort.
- **Map view**: a schematic map per city (Skopje, Ohrid, Bitola) with price pins and a synced list. Areas with many homes collapse into a "+N in area" pin.
- **Building view (real-time 3D)**: each REM building is shown as an architectural model on a turntable.
  - Every flat is one lit window. Gold means it matches your filters, cream means free, dark means taken or sold.
  - Hover a flat to see a card. Click it and the camera flies to the window, then the 3D tour opens.
  - Click a floor to isolate it. The page also shows a floor plan and the list of matching flats.
  - Phones get a 2D fallback, with a "Load the 3D building anyway" button.
- **3D tour**: a full-screen first-person walkthrough with:
  - Exit tour, the title, and Request a viewing.
  - Room dots and feature hotspots in the scene.
  - A room bar and a floor plan inset with "you are here".
  - Back to apartment details.

Palette (sampled from the Figma wireframe): navy `#0E1A2B`, gold `#A38B57`, cream `#F7F5F0`, mist `#E8EBF0`, slate `#3A434F`. Type: Cormorant Garamond (headlines, with lining numbers forced site-wide so figures sit level with capitals), Montserrat (body and interface), and Great Vibes script for the last word of each sentence in h1/h2 headings (added at runtime by `resources/js/lux.js`, which skips abbreviations like "Sv." and acronyms like "REM"). Great Vibes stands in for Beauty Luxury, which is licensed for personal use only; swap `--f-script` in app.css once a commercial licence is bought.

Book a call shows different fields for owners, seekers and investors (role radio at the top); hidden blocks are disabled so they don't submit. The About page has no photos.

```
resources/
  views/find-property.blade.php   the page (uses @vite)
  css/app.css                     tokens + all styles
  js/app.js                       entry: loads data, wires views, hash routing
  js/state.js                     the shared filter state, matching, sorting, formatting
  js/controls.js                  search band, chips, popovers, drawer, view tabs
  js/list.js                      cards, pagination, saved hearts (localStorage)
  js/map.js                       schematic city maps + price pins
  js/building.js                  building view UI + lazy 3D lifecycle + hover card
  js/scene-tower.js               3D building: instanced flats, floor isolation, fly-to
  js/tour.js                      full-screen tour overlay + its own renderer
  js/scene-apartment.js           the apartment interior (lazy-loaded on first tour)
  js/env.js / core.js             capability checks / renderer, loaders, helpers
public/
  data/buildings.json             3 sample buildings
  data/units.json                 136 sample flats (floor, column A–D, status, price…)
  data/listings.json              89 sample listings (79 linked to flats, 10 standalone)
  assets/                         textures + images (placeholders, see HIGGSFIELD_ASSETS.md)
routes/api.example.php            GET /api/listings, /api/units, /api/buildings
routes/web.example.php            GET /find-a-property
app/Http/Controllers/Api/ListingController.php
scripts/make-data.mjs             regenerates the sample data
```

## Latest visual changes

- The REM logo replaces the text wordmark in the header (navy) and footer (white). Files: `public/assets/images/brand/`.
- Navigation links have a visible hover: a sand background and a gold underline.
- The photo divider strips between sections are gone.
- Sections with a photo are full-width photo bands (`.pband` in `resources/css/pages.css`). The text sits on a blurred navy panel over the photo, with gold and white buttons.
- Dropdowns are white, with palette hover colours (full styling in Chrome and Edge; a white fallback elsewhere).
- Listing photos use the stock interiors (placeholders until real REM photos arrive).

## Run it without Laravel

```bash
npm install          # Windows PowerShell: npm.cmd install
npm run dev          # http://localhost:5173  (Windows: npm.cmd run dev)
npm run build:preview
```

The `*.html` files in the root are generated from the Blade views, so edit the views (or `make-pages.mjs`) only. Open http://localhost:5173 for Home and `/find-a-property.html` for the search page.

You can test with these switches:
- `?quality=low|high` forces a quality tier.
- `?webgl=0` shows the 2D fallback.
- `#building` and `#map` open a view directly.

## Add it to a Laravel app

1. Copy these files into the project, keeping their paths (all of `resources/views/` including `partials/` and `services/`, plus `app/Http/Controllers/InquiryController.php`):
   - `resources/views/find-property.blade.php`
   - `resources/css/app.css` and `resources/js/*.js`
   - `public/assets/` and `public/data/`
   - `app/Http/Controllers/Api/ListingController.php`

   If your app already has `app.js`/`app.css`, rename ours (for example `find.js`/`find.css`) and update `@vite([...])` and `laravel/vite.config.js`.
2. `npm install three@^0.171 gsap@^3.12 @fontsource/cormorant-garamond @fontsource/montserrat @fontsource/great-vibes`
3. Paste `routes/web.example.php` into `routes/web.php` and `routes/api.example.php` into `routes/api.php`. On Laravel 11+, run `php artisan install:api` first.
4. On `<body>` in the Blade view, point the endpoints at the API:
   ```
   data-listings-endpoint="{{ route('api.listings.index') }}"
   data-units-endpoint="{{ route('api.units.index') }}"
   data-buildings-endpoint="{{ route('api.buildings.index') }}"
   ```
   The controller reads the JSON files today, and there is an Eloquent example inside it. The front end accepts `{ listings: [...] }`, a plain array, or a Laravel resource `{ data: [...] }`.

## Data model

```json
// units.json — one lit window on the 3D building
{ "id": "7B", "building": "A", "floor": 7, "column": "B", "bedrooms": 2, "size": 68,
  "mode": "long", "price": 620, "currency": "EUR", "status": "available",
  "balcony": true, "parking": false, "petFriendly": false, "furnished": true,
  "selfCheckin": false, "rating": 4.8, "reviews": 31, "interior": "suite-a" }
```

- `mode`: `short` is EUR per night, `long` is EUR per month, `buy` is the total price.
- `status`: `available` lights up. `taken`, `sold` and `reserved` stay dark and can't be clicked.
- `column`: `A`–`D` across the front. Columns B and D have balconies. The layout is in `COLUMNS` in `scene-tower.js`.
- The `floors` value in `buildings.json` sets the building's height, and the model rebuilds itself to match.
- A listing with `building` + `unit` is linked to its flat. It shows the "3D tour" tag and opens the tour.

## Performance and accessibility

- Three.js only loads when the Building view or a tour opens. The first load is about 42 KB gzipped of JS plus CSS and fonts.
- The 3D renders only while the building is on screen and no tour is open.
- Pixel ratio is capped at 2 (1.5 on phones). Bloom runs only on the high tier.
- Geometries, materials and textures are disposed when a building is swapped.
- `prefers-reduced-motion` turns off camera flights, the drift and the intro.
- All 3D actions have an HTML equivalent: the floor list, the floor plan buttons and the matching list. Views are tabs with arrow keys. Esc closes the tour.

## Open items

- [VERIFY: sample listings, buildings, prices and ratings are placeholders. Replace them with live REM data]
- [MISSING: real floor plans per building]
- [MISSING: real building photos for the 2D fallback]
- [MISSING: Facebook and LinkedIn links]
- [VERIFY: six vs seven services] Home copy says six, the lifecycle shows seven
- [VERIFY: market stats on Investors, calculator nightly/monthly rates per city, "we reply within" times]
- [VERIFY COUNT: 60+ vs 90+] on About
- [MISSING: FAQ answers, team names and photos, office map embed, founding story, cleaning Standard price, apartment descriptions and reviews]
- The language switch (EN / MK / TR) is visual only. [MISSING: translations]
- The map is schematic. Swap it for a real map (for example MapLibre) once listings have coordinates.

## Photo credits

Section photos in `public/assets/images/stock/` are from Unsplash (free to use under the Unsplash License, no attribution required). They are stand-ins: swap in REM's own photos when you have them, keeping the same file names. Source ids:

- `home-hero.webp`: https://unsplash.com/photos/1600607687939-ce8a6c25118c (images.unsplash.com/photo-1600607687939-ce8a6c25118c)
- `home-services.webp`: https://unsplash.com/photos/1585412727339-54e4bae3bbf9 (images.unsplash.com/photo-1585412727339-54e4bae3bbf9)
- `office-meeting.webp`: https://unsplash.com/photos/1524758631624-e2822e304c36 (images.unsplash.com/photo-1524758631624-e2822e304c36)
- `svc-3d-rendering.webp`: https://unsplash.com/photos/1503387762-592deb58ef4e (images.unsplash.com/photo-1503387762-592deb58ef4e)
- `svc-furnishing.webp`: https://unsplash.com/photos/1586023492125-27b2c045efd7 (images.unsplash.com/photo-1586023492125-27b2c045efd7)
- `svc-short-term.webp`: https://unsplash.com/photos/1611892440504-42a792e24d32 (images.unsplash.com/photo-1611892440504-42a792e24d32)
- `svc-long-term.webp`: https://unsplash.com/photos/1522708323590-d24dbb6b0267 (images.unsplash.com/photo-1522708323590-d24dbb6b0267)
- `svc-empty-care.webp`: https://unsplash.com/photos/1581858726788-75bc0f6a952d (images.unsplash.com/photo-1581858726788-75bc0f6a952d)
- `svc-cleaning.webp`: https://unsplash.com/photos/1581578731548-c64695cc6952 (images.unsplash.com/photo-1581578731548-c64695cc6952)
- `svc-buying-selling.webp`: https://unsplash.com/photos/1560518883-ce09059eeffa (images.unsplash.com/photo-1560518883-ce09059eeffa)
- `render-bedroom.webp`: https://unsplash.com/photos/1600607687644-c7171b42498f (images.unsplash.com/photo-1600607687644-c7171b42498f)
- `living-sofa.webp`: https://unsplash.com/photos/1555041469-a586c61ea9bc (images.unsplash.com/photo-1555041469-a586c61ea9bc)
- `hotel-bed.webp`: https://unsplash.com/photos/1631049307264-da0ec9d70304 (images.unsplash.com/photo-1631049307264-da0ec9d70304)
- `kitchen-bright.webp`: https://unsplash.com/photos/1484154218962-a197022b5858 (images.unsplash.com/photo-1484154218962-a197022b5858)
- `empty-room.webp`: https://unsplash.com/photos/1484101403633-562f891dc89a (images.unsplash.com/photo-1484101403633-562f891dc89a)
- `bathroom.webp`: https://unsplash.com/photos/1584622650111-993a426fbf0a (images.unsplash.com/photo-1584622650111-993a426fbf0a)
- `house-dusk.webp`: https://unsplash.com/photos/1600585154340-be6161a56a0c (images.unsplash.com/photo-1600585154340-be6161a56a0c)
- `consultation.webp`: https://unsplash.com/photos/1551836022-d5d88e9218df (images.unsplash.com/photo-1551836022-d5d88e9218df)
- `handshake.webp`: https://unsplash.com/photos/1521791136064-7986c2920216 (images.unsplash.com/photo-1521791136064-7986c2920216)
- `paperwork.webp`: https://unsplash.com/photos/1554224154-26032ffc0d07 (images.unsplash.com/photo-1554224154-26032ffc0d07)
- `living-wide.webp`: https://unsplash.com/photos/1600210492486-724fe5c67fb0 (images.unsplash.com/photo-1600210492486-724fe5c67fb0)
- `modern-house.webp`: https://unsplash.com/photos/1600566753190-17f0baa2a6c3 (images.unsplash.com/photo-1600566753190-17f0baa2a6c3)
- `skyline.webp`: https://unsplash.com/photos/1486406146926-c627a92ad1ab (images.unsplash.com/photo-1486406146926-c627a92ad1ab)
- `renovation.webp`: https://unsplash.com/photos/1589939705384-5185137a7f0f (images.unsplash.com/photo-1589939705384-5185137a7f0f)
- `analytics.webp`: https://unsplash.com/photos/1460925895917-afdab827c52f (images.unsplash.com/photo-1460925895917-afdab827c52f)
- `apartment-block.webp`: https://unsplash.com/photos/1545324418-cc1a3fa10c00 (images.unsplash.com/photo-1545324418-cc1a3fa10c00)
- `office-light.webp`: https://unsplash.com/photos/1497366811353-6870744d04b2 (images.unsplash.com/photo-1497366811353-6870744d04b2)
- `team-work.webp`: https://unsplash.com/photos/1556761175-b413da4baf72 (images.unsplash.com/photo-1556761175-b413da4baf72)
- `city-towers.webp`: https://unsplash.com/photos/1582407947304-fd86f028f716 (images.unsplash.com/photo-1582407947304-fd86f028f716)
- `team-table.webp`: https://unsplash.com/photos/1522202176988-66273c2fd55f (images.unsplash.com/photo-1522202176988-66273c2fd55f)
- `office-corridor.webp`: https://unsplash.com/photos/1497366216548-37526070297c (images.unsplash.com/photo-1497366216548-37526070297c)
- `modern-exterior.webp`: https://unsplash.com/photos/1600047509807-ba8f99d2cdde (images.unsplash.com/photo-1600047509807-ba8f99d2cdde)
- `video-call.webp`: https://unsplash.com/photos/1588196749597-9ff075ee6b5b (images.unsplash.com/photo-1588196749597-9ff075ee6b5b)
- `living-bright.webp`: https://unsplash.com/photos/1560448204-e02f11c3d0e2 (images.unsplash.com/photo-1560448204-e02f11c3d0e2)
- `facade-balconies.webp`: https://unsplash.com/photos/1460317442991-0ec209397118 (images.unsplash.com/photo-1460317442991-0ec209397118)
- `cozy-room.webp`: https://unsplash.com/photos/1502672260266-1c1ef2d93688 (images.unsplash.com/photo-1502672260266-1c1ef2d93688)
- `dining.webp`: https://unsplash.com/photos/1617806118233-18e1de247200 (images.unsplash.com/photo-1617806118233-18e1de247200)
- `bedroom-calm.webp`: https://unsplash.com/photos/1595526114035-0d45ed16cfbf (images.unsplash.com/photo-1595526114035-0d45ed16cfbf)

Which photo sits on which section is listed in `PHOTOS` at the top of `scripts/make-pages.mjs`. The Home page no longer has the 3D building; the 3D building and tour stay on Find a property.
