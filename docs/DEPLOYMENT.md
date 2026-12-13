# Setup and deployment guide

How to run REM on your own computer and how to put it on a server.

## What you need
| Tool | Version |
|---|---|
| PHP | 8.3 or newer, with the `pdo_sqlite` (or `pdo_mysql`), `mbstring`, `openssl`, `fileinfo` and `gd` extensions |
| Composer | 2.x |
| Node.js + npm | Node 20 or newer (only to build the CSS/JS) |
| Database | SQLite (default) or MySQL 8 / MariaDB 10.6+ |
| Web server | Nginx or Apache with PHP-FPM, pointing at `public/` |

## 1. Local setup
```bash
git clone https://github.com/Nikola-Nico/Rem.git
cd Rem
composer install
npm install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite   # SQLite only
php artisan migrate --seed       # creates tables, the first admin and sample data
npm run build                    # or `npm run dev` while editing JS/CSS
php artisan serve                # http://127.0.0.1:8000
```
`migrate --seed` prints the admin login. If `REM_ADMIN_PASSWORD` is empty a random password is made and printed **once**; copy it.

Run the tests with `php artisan test`.

## 2. Settings (`.env`)
| Key | What it does | Production value |
|---|---|---|
| `APP_ENV` | Environment | `production` |
| `APP_DEBUG` | Shows error details | `false` |
| `APP_URL` | Public address; used in invite links | `https://your-domain` |
| `APP_KEY` | Encrypts sessions/cookies | made by `php artisan key:generate`; never share or change it once live |
| `DB_CONNECTION` | `sqlite` or `mysql` | see below |
| `SESSION_SECURE_COOKIE` | Sends cookies only over HTTPS | `true` |
| `MAIL_MAILER`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS` | Outgoing email (investor invites, enquiry alerts). `log` only writes to `storage/logs` | your SMTP provider |
| `REM_ADMIN_EMAIL` / `REM_ADMIN_PASSWORD` / `REM_ADMIN_NAME` | First REM Admin login, created by `db:seed` | a real address and a strong password |
| `REM_DEMO` | Shows **Reset sample data** in REM Admin | `false` |
| `REM_INQUIRIES_TO` | Where "Book a call" requests are emailed | the team inbox |
| `REM_INVITE_DAYS` | How long a one-time investor link works | `7` (default) |

### MySQL instead of SQLite
```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=rem
DB_USERNAME=rem
DB_PASSWORD=********
```
Create the empty database and user first, then run the migrations.

## 3. Deploying to a server
1. Copy the code to the server (`git clone` / `git pull`).
2. Install without dev packages:
   ```bash
   composer install --no-dev --optimize-autoloader
   npm ci && npm run build
   ```
3. Create `.env` from `.env.example` and fill in the production values above. Run `php artisan key:generate` **only the first time**.
4. Create the tables and the first admin:
   ```bash
   php artisan migrate --force
   php artisan db:seed --force          # first deploy only: admin login + sample projects
   ```
   `db:seed` creates the admin **and** the sample projects and investors from `DemoSeeder`. For a live site without sample data, remove the line `$this->call(DemoSeeder::class);` from `database/seeders/DatabaseSeeder.php` before seeding. [VERIFY: real project list]
5. Cache the configuration:
   ```bash
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```
6. File permissions: the web server user must be able to write to `storage/`, `bootstrap/cache/` and (for SQLite) `database/` and `database/database.sqlite`.
7. Point the web server's document root at `public/`. Nginx example:
   ```nginx
   server {
       server_name rem.mk;
       root /var/www/rem/public;
       index index.php;
       location / { try_files $uri $uri/ /index.php?$query_string; }
       location ~ \.php$ {
           include fastcgi_params;
           fastcgi_pass unix:/run/php/php8.3-fpm.sock;
           fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
       }
       location ~ /\.(?!well-known) { deny all; }
   }
   ```
   Apache: `public/.htaccess` is included; enable `mod_rewrite`.
8. Turn on HTTPS (e.g. Let's Encrypt / certbot) and set `SESSION_SECURE_COOKIE=true`.
9. Queue and scheduler: emails are sent straight away, so no queue worker is needed. If you later set `QUEUE_CONNECTION=database` for mail, run `php artisan queue:work` under Supervisor.

Health check: `GET /up` returns 200 when the app is running.

## 4. Updating a live site
```bash
php artisan down
git pull
composer install --no-dev --optimize-autoloader
npm ci && npm run build
php artisan migrate --force
php artisan config:cache && php artisan route:cache && php artisan view:cache
php artisan up
```

## 5. Backups
- SQLite: copy `database/database.sqlite` (e.g. nightly with cron).
- MySQL: `mysqldump rem > rem-$(date +%F).sql`.
- Keep `.env` (especially `APP_KEY`) in a safe place; without it existing sessions and encrypted values can't be read.

## 6. Go-live checklist
- [ ] `APP_ENV=production`, `APP_DEBUG=false`, correct `APP_URL`
- [ ] `REM_DEMO=false`
- [ ] Strong `REM_ADMIN_PASSWORD`, admin login tested
- [ ] SMTP set; send a test invite to yourself
- [ ] HTTPS on, `SESSION_SECURE_COOKIE=true`
- [ ] Backups scheduled
- [ ] Sample projects replaced with real ones [VERIFY]
- [ ] Privacy, terms and cookies pages written (the footer links to them) [MISSING]
