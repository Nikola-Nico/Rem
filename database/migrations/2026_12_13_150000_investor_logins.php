<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Investors no longer open the portal from an open link. REM sends a one-time
// invite link; the investor sets a password and signs in with email + password.
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('investors', function (Blueprint $table) {
            $table->dropUnique(['access_token']);
        });
        Schema::table('investors', function (Blueprint $table) {
            $table->dropColumn('access_token');
            $table->string('password')->nullable()->after('email');
            $table->rememberToken()->after('password');
            $table->string('invite_token', 64)->nullable()->unique()->after('remember_token'); // sha256 of the link token
            $table->timestamp('invite_expires_at')->nullable()->after('invite_token');
            $table->string('change_note', 500)->nullable()->after('change_request');
        });
    }

    public function down(): void
    {
        Schema::table('investors', function (Blueprint $table) {
            $table->dropUnique(['invite_token']);
        });
        Schema::table('investors', function (Blueprint $table) {
            $table->dropColumn(['password', 'remember_token', 'invite_token', 'invite_expires_at', 'change_note']);
            $table->string('access_token', 64)->nullable()->unique();
        });
    }
};
