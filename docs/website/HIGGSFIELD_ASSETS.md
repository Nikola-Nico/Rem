# Higgsfield asset list

**Status:** none of these were generated with Higgsfield yet. The Higgsfield connector in this session was read-only, so every file below is a **procedural placeholder** made by `scripts/generate_assets.py` (cleaned photos are your own photos, retouched in code).
Each placeholder already has its final file name. To swap one in, generate it with Higgsfield, export it as **WebP** (or KTX2, see README), and save it over the placeholder. No code changes are needed.

Suggested models (from the Higgsfield catalogue, Dec 2026):
- **GPT Image 2.6**: the default for textures and new reference angles. Attach the reference photos.
- **Seedream 5.5**: for branding removal, because it edits a photo and leaves everything else unchanged.
- **Soul Location**: for the city skyline and night-sky environments.

Reference photos (originals in `scripts/reference/`):
`tower-night.jpg`, `suite-bed-view.jpg`, `suite-living.jpg`, `suite-bedroom.jpg`, `suite-kitchen.jpg`, `suite-bed-window.jpg`, `suite-bath.jpg`.

Shared prompt suffix for all textures:
> *Seamless tileable texture, perfectly flat orthographic top-down view, even diffuse lighting, no shadows, no highlights, no perspective, no vignette, physically based albedo, 2048×2048, edges wrap seamlessly on all sides.*

---

## 1. Seamless PBR textures → `public/assets/textures/`

| File | Used in | Repeat | Prompt (plus the shared suffix) | References |
|---|---|---|---|---|
| `walnut-veneer.webp` | Media wall, nightstands, kitchen base units, fridge column, wardrobe, desk, cornice, skirting | 1×1 per panel | Book-matched American walnut veneer, satin lacquer, long straight quarter-cut grain with gentle flame figure, warm chocolate to honey tones matching the reference panelling | `suite-living.jpg`, `suite-kitchen.jpg` |
| `walnut-veneer-rough.webp` | Roughness map for walnut (linear, greyscale) | 1×1 | Greyscale roughness map for the walnut veneer above: grain pores slightly rougher (lighter), lacquered areas smoother (darker) | output of the row above |
| `marble-floor-tile.webp` | Living room and kitchen floor | 3.7×7 | Polished cream porcelain floor tiles, 60×120 cm, two tiles side by side across the texture, warm ivory with very soft beige clouding, thin light-taupe grout lines on the left edge, top edge and centre | `suite-kitchen.jpg` (floor) |
| `carpet-plum-geometric.webp` | Bedroom and living carpet | 2.2×2.6 | Wall-to-wall hotel carpet, deep plum / aubergine cut pile, fine dusty-pink geometric lattice of diamonds with eight-point stars, as in the reference | `suite-bedroom.jpg`, `suite-living.jpg` |
| `mosaic-brown.webp` | Bathroom feature wall | 4×4 | Square glass and stone mosaic tiles 2×2 cm, random blend of espresso, walnut, caramel and sand, thin dark grout, slight sheen | `suite-bath.jpg` |
| `granite-black.webp` | Kitchen counter, bathroom vanity | 1×1 | Polished black granite (Black Galaxy style), deep black with sparse fine silver and bronze flecks | `suite-kitchen.jpg`, `suite-bath.jpg` |
| `headboard-cream-panel.webp` | Tall padded headboard (one vertical panel, repeated 6×) | 1 per panel | One tall vertical upholstered headboard panel, cream linen-look fabric, soft padded edges darkening slightly at the seams, front view, 512×2048 | `suite-bedroom.jpg`, `suite-bed-window.jpg` |
| `curtain-plum.webp` | Blackout curtains | 1×1 | Heavy plum velvet curtain fabric hanging in soft vertical folds, front view, even light, 1024×2048 | `suite-bedroom.jpg` |
| `curtain-sheer.webp` | Sheer curtains (needs **alpha**) | 1×1 | Translucent ivory voile sheer curtain with soft vertical folds, transparent background, PNG/WebP with alpha, 1024×2048 | `suite-bed-window.jpg` |
| `fabric-cream.webp` | Dining chairs, bed base | 1×1 | Cream chenille upholstery fabric, fine woven texture | `suite-bedroom.jpg` (chairs) |
| `linen-white.webp` | Sheets, duvet, pillows | 1×1 | Crisp white hotel sateen bed linen with fine tone-on-tone satin stripes | `suite-bed-window.jpg` |
| `fabric-damask-mauve.webp` | Bed runner, cushions | 1×1 | Mauve and taupe jacquard damask, large round floral medallions, woven texture | `suite-bed-window.jpg` |
| `wall-cream.webp` | Painted walls | per wall | Warm cream matte painted plaster wall, extremely subtle roller texture | `suite-living.jpg` |
| `wall-mauve-texture.webp` | Wall behind the headboard | 1×1 | Textured mauve-brown grasscloth wallcovering with fine vertical fibres | `suite-bedroom.jpg` |
| `bath-wall-tile.webp` | Bathroom walls and floor, kitchen backsplash (tinted lighter) | 2×2.4 | Large-format 60×120 cm beige limestone-look porcelain tiles, soft warm sand with faint veining, thin grout lines | `suite-bath.jpg` |
| `water-normal.webp` | Exterior water reflections (linear normal map) | tiled in shader | Tangent-space normal map of calm water with gentle ripples, blue-purple normal-map colours, seamless | – |

## 2. Extra reference angles (for modelling; not loaded by the site)

Save to `scripts/reference/generated/`. They guide future refinements of `scene-apartment.js`.

| File | Prompt | References |
|---|---|---|
| `angle-opposite-wall.webp` | Same hotel studio suite photographed from the headboard looking toward the walnut TV wall, vanity desk and round dining table, same materials, lighting and furniture, wide-angle real-estate photo, all branding removed, TV shows a minimal "REM" wordmark | all 6 interior photos |
| `angle-balcony-out.webp` | Standing on the private balcony of this suite looking out over a modern waterfront skyline by day, glass balustrade, two dark wicker chairs and a small round table, wide angle | `suite-bedroom.jpg`, `suite-living.jpg` |
| `angle-bath-doorway.webp` | The suite bathroom photographed from the doorway: brown mosaic feature wall with wall-hung toilet, black granite vanity with mirror on the left, frameless glass rain shower at the far end, beige limestone tiles | `suite-bath.jpg` |

## 3. Backdrops and environments

| File | Used in | Prompt | Model |
|---|---|---|---|
| `public/assets/images/backdrop-skyline-day.webp` | View through the balcony glass (curved panorama) | Ultra-wide panoramic photo of a calm modern city waterfront by day seen from a 20th-floor balcony, river or lake in the foreground, contemporary towers at mid-distance, soft hazy blue sky with light cloud, natural colour, no people, 2560×1080 (21:9). Keep the horizon at 64% from the top | Soul Location |
| `public/assets/textures/night-sky.webp` | Exterior sky dome (equirectangular) | Equirectangular 2:1 panorama of a clear dark night sky above a city, deep blue-black gradient, faint stars, subtle light haze at the horizon, monochrome-friendly, no moon, no buildings, 4096×2048 | Soul Location |

## 4. Clean photos for listing cards and the UI → `public/assets/images/`

Prompt for **Seedream 5.5** (edit mode, one photo at a time):
> *Remove every "Royal Continental Suites" logo, emblem and Arabic text. On TV screens, replace the logo with a black screen showing a small, thin, centred serif "REM" wordmark. Leave everything else exactly as it is: furniture, light, colour and framing.*

For the tower photo:
> *Replace the illuminated "Royal Continental Suites" sign, emblem and Arabic text on the podium with one minimal thin serif "REM" wordmark in white light, centred. Leave the building, lights and water reflections unchanged.*

| File | Source | Used in | Placeholder method |
|---|---|---|---|
| `tower-night-clean.webp` | `tower-night.jpg` | Source for the mono version | Sign covered with a dark fascia and REM set in code |
| `tower-night-mono.webp` | ↑ desaturated | Building photo in the 2D fallback (phones, no WebGL) | Greyscale of the above |
| `suite-bed-view.webp` | `suite-bed-view.jpg` | Listing card 14C, gallery | TV logo replaced with REM |
| `suite-living.webp` | `suite-living.jpg` | Listing card 16B, gallery | TV logo replaced with REM |
| `suite-bedroom.webp` | `suite-bedroom.jpg` | Listing card 20B, gallery | Unchanged (no branding) |
| `suite-kitchen.webp` | `suite-kitchen.jpg` | Listing card (Ohrid sample), gallery | Unchanged |
| `suite-bed-window.webp` | `suite-bed-window.jpg` | Listing card 23A, gallery | Unchanged |
| `suite-bath.webp` | `suite-bath.jpg` | Listing card (Ohrid sample), gallery | Branded amenity sachets blurred |
| `listing-*.webp` (6 files) | crops of the cleaned photos | Sample listing cards for non-tower apartments | **Replace with real photos of those apartments** |
| `og-rem.webp` | composed | Social share image | Composed in code |

Listing cards on the Find a property page show photos in full colour.


## 5. Find a property page: new assets

The building model and the map are drawn in code (no textures needed). These images would replace placeholders on the page:

| File | Used in | Prompt | Model |
|---|---|---|---|
| `public/assets/images/building-a.webp`, `building-b.webp`, `building-c.webp` | 2D fallback photo per building (set `image` in `buildings.json`) | Real photo of each REM building at dusk, straight-on, warm lit windows, navy sky, no signage except a small REM wordmark. **[MISSING: real REM building photos]**; until then a Soul Location render: "Contemporary 12-storey residential building in Skopje at blue hour, light stone floor slabs, full-height glass, glass balconies on alternate bays, calm street, architectural photo, 4:5" | Soul Location / real photo |
| `public/assets/images/listing-*.webp` (one set of 4 per listing) | List view cards, map list, hover card | **Use real photos of each apartment.** Placeholders reuse the suite photos | – |
| `public/assets/images/og-find.webp` | Social share image for /find-a-property | Navy (#0E1A2B) background, a thin gold (#A38B57) line drawing of a residential tower with a few lit windows, "Find your next home or stay" in a light serif, REM wordmark, 1200×630 | GPT Image 2.6 |

## 6. Other pages: placeholders to replace

These spots show a navy box with a gold label today. Same style rules as section 4 (calm, editorial, warm daylight, no people's faces unless they are the real team).

| Where | Label on the page | What to make | File |
|---|---|---|---|
| About hero + story | TEAM / OFFICE PHOTO | The real REM team or office in Skopje (a photo, not generated) | `public/assets/images/team.webp` |
| About team grid (8) | TEAM PHOTO | Real portraits only. Don't generate people | `public/assets/images/team/{name}.webp` |
| About, Apartment | MAP | A real map embed (Google Maps / MapLibre), not an image | — |
| Service pages hero | IMAGE · {service} | One per service: 3D render on a screen, furnished living room, guest-ready bedroom, signed lease on a table, quiet sealed flat with a checklist, cleaner making a bed (hands only), keys handed over at a door | `public/assets/images/service-{slug}.webp` (1600×1000) |
| Furnishing page | BEFORE / AFTER GALLERY | Real before/after pairs from REM projects | `public/assets/images/work/` |

After adding a file, set `img: '…'` for that service in `scripts/make-pages.mjs` and run it again.
