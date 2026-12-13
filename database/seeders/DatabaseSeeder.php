<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // REM team login for /admin. Set REM_ADMIN_EMAIL and REM_ADMIN_PASSWORD
        // in .env; without a password a random one is made and printed once.
        $email = config('rem.admin.email');
        if (! User::where('email', $email)->exists()) {
            $password = config('rem.admin.password') ?: Str::password(16, symbols: false);
            User::create(['name' => config('rem.admin.name'), 'email' => $email, 'password' => $password]);
            $this->command?->info("REM Admin login: {$email} / ".(config('rem.admin.password') ? '(password from .env)' : $password));
        }

        $this->call(DemoSeeder::class);
    }
}
