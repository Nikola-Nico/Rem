<p align="center">
  <img src="public/brand/rem-logo-navy.png" alt="REM" height="64">
</p>

# REM: website, REM Invest and REM Admin (one Laravel app)

**Source repository:** <https://github.com/Nikola-Nico/Rem>

One Laravel app, one database, three parts:

| Part | Address | Who it is for |
|---|---|---|
| **REM website** | `/`, `/for-owners`, `/find-a-property`, `/services`, `/services/{slug}`, `/investors`, `/about`, `/book-a-call`, `/thank-you`, `/apartments/{id}` | Everyone (public) |
| **Property data API** | `/api/listings`, `/api/units`, `/api/buildings` | The Find a property page (list, map, 3D building) |
| **REM Invest** | `/invest` (sign in at `/invest/login`, first-time link `/invest/invite/{token}`) | Invited investors |
| **REM Admin** | `/admin` (sign in at `/admin/login`) | The REM team |

The website came from `rem-website/`; its own notes (pages, 3D building, data model, photo credits, open items) are in `docs/website/README.md`.
The website links to REM Invest only quietly: "Investor login" in the footer and a sign-in line on the Investors page. New investors still get in through their invite email.

**Website enquiries.** Every "Book a call" request is saved and shown in REM Admin under *Website enquiries* (New → Contacted → Closed). The REM team is also emailed at `REM_INQUIRIES_TO` (default info@rem.mk), with reply-to set to the visitor. For an investor enquiry, *Create investor account* fills in the new-account form. "Reset sample data" never deletes enquiries.

## How the two sides work together
- REM creates an account in Admin and gets a **one-time link** for the investor. The investor opens it, sets a password, and from then on signs in with email + password. A used, replaced or expired link stops working. The admin can make a new link at any time (Email invite / Resend invite / Email new password link). Only a hash of the link is stored.
- **Only REM sets the capital** (Add funds in Admin). The investor's capital field is read-only, and the server refuses changes from the investor.
- An investor confirms a plan, so the money is **reserved** on the chosen projects. REM clicks **Approve plan** to lock it. REM **can't edit a confirmed plan**; it can only add funds, which the investor can plan as new money.
- The investor can **Request a change** (with an optional note). REM then clicks **Release for plan change** (all money is free again) or **Keep locked**.
- **Mark finished** on a project pays back every investor in it, locked money with the target return.
- Each page refreshes every 15 s, so each side sees what the other did. All rules are checked on the server.

## Languages (website)

The public website is in English at `/…` and in Macedonian at `/mk/…`; the EN / MK switch in the header opens the same page in the other language.

- Page texts: wrapped in `__('English text')` in the Blade views; the Macedonian is in `lang/mk.json`.
- Texts written by the scripts (listing cards, filters, 3D building, tour) and the listing data: `t('English text')` from `resources/js/i18n.js`, with the Macedonian in `lang/js/mk.json`.
- Links: use `lurl('/path')` in views and `url('/path')` in scripts, so visitors stay in their language.
- A missing translation shows the English text. `php artisan test` fails if a page text has no Macedonian.

**REM Admin** and **REM Invest** have the same EN / MK switch (on their sign-in pages and in the header). Each portal remembers its own choice in the session and a cookie (`App\Http\Middleware\PortalLocale`). The "Investor login" links on the Macedonian website open REM Invest in Macedonian.

- Page texts and server messages: `__()` in the views and controllers, Macedonian in `lang/mk.json` (plus `lang/mk/portal.php` for words that mean something else on the website).
- Script texts: `t()` in `resources/js/admin.js` and `resources/js/invest.js`, Macedonian in `lang/js/admin-mk.json` and `lang/js/invest-mk.json`.
- The investor activity log is stored in English and shown in the portal's language (`App\Support\ActivityText`).
- Emails to investors (invites, password links) are in English.

## Documentation
| Document | What's in it |
|---|---|
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Setup and deployment: requirements, `.env`, server, updates, backups, go-live checklist |
| [docs/DATABASE.md](docs/DATABASE.md) | Database schema: diagram, every table and column, how money moves |
| [docs/ACCESS-CONTROL.md](docs/ACCESS-CONTROL.md) | Who can do what (public, investor, REM team), guards, rate limits, adding admins |
| [docs/ADMIN-GUIDE.md](docs/ADMIN-GUIDE.md) | Instructions for the REM team using REM Admin |
| [docs/website/README.md](docs/website/README.md) | Website notes: pages, 3D building, data model, photo credits |

## Run locally
```bash
composer install
npm install
cp .env.example .env && php artisan key:generate   # first time only
php artisan migrate --seed    # admin login from REM_ADMIN_EMAIL / REM_ADMIN_PASSWORD (random + printed if empty)
npm run build                 # or `npm run dev` while editing JS/CSS
php artisan serve             # http://127.0.0.1:8000
```
Run the tests with `php artisan test`.

## Code map
- `app/Services/Plans.php`: every business rule (confirm, approve, request change, release, add funds, finish and pay back)
- `app/Http/Controllers/InvestController.php`, `InvestAuthController.php` (invite + sign in), `Admin/AdminController.php`, `Admin/AuthController.php`
- `app/Models/`: `Investor` (account + draft plan), `Project`, `Commitment` (reserved/locked money)
- `config/rem.php`: categories, activity feed, admin and demo settings
- `database/seeders/DemoSeeder.php`: sample projects and investors
- `resources/views/`: website pages (`home`, `services/*`, `partials/*`…), `invest/*`, `admin/*`, `mail/*`
- Website front end: `resources/js/site.js` (most pages), `app.js` (Find a property + 3D), `apartment.js`; `resources/css/app.css`, `pages.css`
- Investor/admin front end: `resources/js/invest.js`, `admin.js`, `shared/`; `resources/css/base.css`, `portal.css`, `admin.css`, `gate.css` (sign-in pages)
- `app/Http/Controllers/InquiryController.php` (Book a call form → `Inquiry` model + team email), `Api/ListingController.php` (property data from `public/data/*.json`)

## Before going live
- In `.env`: `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://your-domain`, `REM_DEMO=false` (hides "Reset sample data"), set `REM_ADMIN_PASSWORD`.
- [VERIFY: real project list and returns]: everything in `DemoSeeder` and `config/rem.php` is demo data.
- [MISSING: project descriptions and documents, privacy policy text]

## Credits
<a href="https://next.edu.mk"><img src="public/brand/brainster-next-logo.svg" alt="Brainster Next College" height="38"></a>

This project was made at **[Brainster Next College](https://next.edu.mk)**. The Brainster Next credit and logo also appear in the footer of the website, REM Invest and REM Admin (`public/brand/brainster-next-logo*.svg`).
