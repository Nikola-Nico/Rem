# Access control

REM has three kinds of visitor. Each is kept apart by a separate Laravel **auth guard**, so signing in to one part never gives access to another.

| Who | Guard / table | Signs in at | Can open |
|---|---|---|---|
| Public visitor | none | – | the website (`/`, `/mk/…`), `/api/listings`, `/api/units`, `/api/buildings`, the Book a call form |
| Investor | `investor` → `investors` table | `/invest/login` (first time: `/invest/invite/{token}`) | `/invest` and `/invest/api/me*`, **only their own account** |
| REM team (admin) | `web` → `users` table | `/admin/login` | `/admin` and `/admin/api/*`: everything |

Defined in `config/auth.php` (guards and providers) and `routes/web.php` (which middleware protects which route).

## Roles and permissions

### Public
- Read the website and property data.
- Send a Book a call request (`POST /book-a-call`, max 10 per minute per IP).
- Cannot see any investor, project amount or enquiry.

### Investor (`auth:investor`)
| Can | Cannot |
|---|---|
| See their own capital, plan, payouts and activity | See another investor's data (the API has no investor id: it always uses the signed-in account) |
| Change their name and privacy (`anon` / `visible`) | Change their capital: the server ignores it |
| Build, save and confirm a plan (reserves money on projects) | Change a plan after confirming; only **request** a change |
| Request a change to a confirmed plan, or withdraw the request | Approve, release, finish projects or create accounts |

### REM team (`auth`, guard `web`)
Every user in the `users` table is a full administrator. There is only one admin role.

| Action | Route |
|---|---|
| See all plans, investors, projects and enquiries | `GET /admin`, `GET /admin/api/state` |
| Create an investor account (sends the invite) | `POST /admin/api/investors` |
| Email invite / Resend invite / Email new password link | `POST /admin/api/investors/{code}/invite` |
| Add funds | `POST /admin/api/investors/{code}/funds` |
| Approve a plan (locks the money) | `POST /admin/api/investors/{code}/approve` |
| Release for plan change / Keep locked | `POST …/release`, `POST …/keep` |
| Remove an investor | `DELETE /admin/api/investors/{code}` |
| Mark a project finished (pays everyone back) | `POST /admin/api/projects/{id}/finish` |
| Change an enquiry's status | `PATCH /admin/api/inquiries/{id}` |
| Reset sample data (**only when `REM_DEMO=true`**, otherwise 404) | `POST /admin/api/reset` |

REM **cannot edit a confirmed plan**: the only ways to change one are Release (back to the investor) or Mark finished.

## How the protection works
- **Separate guards.** `auth:investor` and `auth` (web) check different tables. An investor session is not an admin session and the reverse. Signing out of one portal leaves the other signed in.
- **Redirects.** A guest who opens `/admin/*` is sent to `/admin/login`; a guest on `/invest/*` to `/invest/login` (`bootstrap/app.php`). API calls get a JSON 401 instead.
- **Server-side rules.** Every business rule (plan must total 100 %, only open projects, no double change requests, capital only changed by REM…) is checked in `app/Services/Plans.php`, not just in the browser.
- **Validation.** Every form and API request is validated in its controller; unknown fields are ignored.
- **CSRF.** All `POST`/`PATCH`/`DELETE` requests from the portals and the website need Laravel's CSRF token.
- **Passwords.** Stored as bcrypt hashes (`BCRYPT_ROUNDS=12`). Investor passwords need at least 8 characters.
- **One-time links.** Only a sha256 hash of the invite token is stored (`investors.invite_token`). A link works once, until `invite_expires_at` (`REM_INVITE_DAYS`, default 7 days), and stops working as soon as a new one is made or it is used.
- **Rate limits** (`app/Providers/AppServiceProvider.php`):
  - sign-in: 5 tries per minute per email + IP (`throttle:login`)
  - invite links: 20 per minute per IP (`throttle:invite`)
  - Book a call: 10 per minute per IP
- **Sessions.** Stored in the database, regenerated on sign-in and sign-out. In production set `SESSION_SECURE_COOKIE=true` (HTTPS only).
- **Removed investors.** Removing an investor clears the invite and soft-deletes the account, so they can't sign in; their confirmed plans stay visible to REM. An investor without plans is deleted completely.

## Adding another admin
There is no "add admin" screen. On the server:
```bash
php artisan tinker
>>> App\Models\User::create(['name' => 'Ana', 'email' => 'ana@rem.mk', 'password' => 'a-strong-password']);
```
The password is hashed automatically. To remove an admin: `App\Models\User::where('email', 'ana@rem.mk')->delete();`

To change an admin password:
```bash
php artisan tinker
>>> App\Models\User::where('email', 'admin@rem.mk')->first()->update(['password' => 'new-strong-password']);
```

## Tests
`tests/Feature` checks the rules above (guests are redirected, an investor can't change capital, links expire, etc.). Run `php artisan test`.
