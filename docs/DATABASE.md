# Database schema

One database (SQLite by default, MySQL also works) holds the website enquiries, REM Invest and REM Admin. Tables are created by the migrations in `database/migrations/`; sample data comes from `database/seeders/`.

Money is always stored as **whole euros** (unsigned integers). Property listings on the website are not in the database: they are JSON files in `public/data/` served by `/api/listings`, `/api/units` and `/api/buildings`.

## Diagram

```mermaid
erDiagram
    users ||--o{ sessions : "signs in (admin)"
    investors ||--o{ commitments : "reserves / locks money"
    investors ||--o{ payouts : "is paid back"
    investors ||--o{ investor_events : "activity feed"
    projects ||--o{ commitments : "receives"
    projects ||--o{ payouts : "pays out"

    users {
        bigint id PK
        string name
        string email UK
        string password
        string remember_token
        timestamps created_updated
    }
    investors {
        bigint id PK
        string code UK "INV-1042"
        string name
        string email UK
        string password "null until invite accepted"
        string remember_token
        string invite_token UK "sha256 of one-time link"
        timestamp invite_expires_at
        string phone
        bigint capital "euros, set only by REM"
        string privacy "anon | visible"
        json draft "unconfirmed plan"
        bool change_request
        string change_note
        date confirmed_at
        timestamp deleted_at "soft delete"
    }
    projects {
        string id PK "slug"
        string cat "category id, config/rem.php"
        string name
        string tag
        string place
        bigint invest
        bigint value
        tinyint progress
        decimal target "target return %"
        smallint months
        string img
        string status "active | realized"
        timestamp finished_at
        int sort
    }
    commitments {
        bigint id PK
        bigint investor_id FK
        string category
        string project_id FK
        bigint amount
        string status "pending | locked"
    }
    payouts {
        bigint id PK
        bigint investor_id FK
        string project_id FK
        string category
        bigint amount
        bigint gain
        bool approved
        timestamp paid_at
    }
    investor_events {
        bigint id PK
        bigint investor_id FK
        string type
        string title
        string detail
    }
    inquiries {
        bigint id PK
        string role "owner | seeker | investor"
        string name
        string email
        string phone
        text message
        json details
        string status "new | contacted | closed"
        timestamp status_at
    }
```

## Tables

### `users`: REM team (REM Admin logins)
| Column | Type | Notes |
|---|---|---|
| id | bigint, PK | |
| name | string | |
| email | string, unique | admin sign-in |
| email_verified_at | timestamp, null | not used |
| password | string | bcrypt hash |
| remember_token | string, null | "Remember me" |
| created_at, updated_at | timestamps | |

Every row in `users` is a full REM Admin user (there are no roles; see [ACCESS-CONTROL.md](ACCESS-CONTROL.md)).

### `investors`: REM Invest accounts
| Column | Type | Notes |
|---|---|---|
| id | bigint, PK | |
| code | string, unique | public id such as `INV-1042`; used in admin URLs |
| name | string(60) | |
| email | string(80), unique, null | sign-in |
| password | string, null | bcrypt hash; empty until the investor opens the invite link |
| remember_token | string, null | |
| invite_token | string(64), unique, null | **sha256 hash** of the one-time link, never the link itself |
| invite_expires_at | timestamp, null | link stops working after this (`REM_INVITE_DAYS`) |
| phone | string(30), null | |
| capital | bigint unsigned | euros; only REM changes it |
| privacy | string(10) | `anon` (other investors can't see the name) or `visible` |
| draft | json, null | plan not yet confirmed: `{category: {on, pct, project}}` |
| change_request | boolean | investor asked to change a confirmed plan |
| change_note | string(500), null | optional note with the request |
| confirmed_at | date, null | |
| created_at, updated_at | timestamps | |
| deleted_at | timestamp, null | soft delete: a removed investor's confirmed plans stay visible to REM |

### `projects`: where investors' money goes
| Column | Type | Notes |
|---|---|---|
| id | string, PK | slug, e.g. `grand-river` |
| cat | string | category id from `config/rem.php` (`rent-sell`, `renovate`, `stocks`, `business`, `build`, `furnish`) |
| name, tag, place | string | shown on the project card |
| invest | bigint unsigned | amount the project needs |
| value | bigint unsigned | expected value |
| progress | tinyint | 0–100 % |
| target | decimal(5,1), null | target return %, used to pay out |
| months | smallint, null | finished projects: months to sale |
| img | string | image path |
| status | string(10) | `active` or `realized` |
| finished_at | timestamp, null | set by **Mark finished** |
| sort | int | display order |

### `commitments`: money reserved or locked in a project
| Column | Type | Notes |
|---|---|---|
| id | bigint, PK | |
| investor_id | FK → investors.id | cascade on delete |
| category | string | one commitment per category per investor (`unique(investor_id, category)`) |
| project_id | FK → projects.id | restrict on delete |
| amount | bigint unsigned | euros |
| status | string(10) | `pending` (confirmed by investor, waiting for REM) → `locked` (approved by REM) |

### `payouts`: what each investor got back from a finished project
| Column | Type | Notes |
|---|---|---|
| id | bigint, PK | |
| investor_id | FK → investors.id | cascade on delete |
| project_id | FK → projects.id | restrict on delete |
| category | string | |
| amount | bigint unsigned | money that was in the project |
| gain | bigint unsigned | return on top (0 if the money was only reserved) |
| approved | boolean | `true` = was locked, paid with target return |
| paid_at | timestamp | |

### `investor_events`: the investor's activity feed
| Column | Type | Notes |
|---|---|---|
| id | bigint, PK | |
| investor_id | FK → investors.id | cascade on delete |
| type | string(20) | `opened`, `confirmed`, `approved`, `funds`, `change`, `withdrawn`, `released`, `kept`, `payout` |
| title | string | stored in English, translated when shown |
| detail | string(600), null | |

### `inquiries`: "Book a call" requests from the website
| Column | Type | Notes |
|---|---|---|
| id | bigint, PK | |
| role | string(10) | `owner`, `seeker`, `investor` |
| name | string(120) | |
| email | string(120) | |
| phone | string(40), null | |
| message | text, null | |
| details | json, null | the rest of the form (location, budget, services…) |
| status | string(10) | `new` → `contacted` → `closed` |
| status_at | timestamp, null | last status change |
| created_at, updated_at | timestamps | index on `(status, created_at)` |

### Laravel system tables
`sessions` (sign-in sessions for both portals), `password_reset_tokens` (not used), `cache`, `cache_locks` (rate limiting), `jobs`, `job_batches`, `failed_jobs` (queue).

## How money moves
1. REM creates an investor with a `capital`.
2. The investor builds a plan (`investors.draft`) and confirms it → one `commitments` row per category with `status = pending`.
3. REM approves → `status = locked`.
4. Change request → REM releases (commitments deleted, money free again) or keeps it locked.
5. REM marks a project finished → every commitment in it becomes a `payouts` row (locked: `gain = amount × target %`; pending: `gain = 0`), the gain is added to `investors.capital`, the commitment is removed (the money is free for a new plan) and the project becomes `realized`.

All of these rules live in `app/Services/Plans.php`.
