<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// "Book a call" requests from the website, handled by the REM team in REM Admin.
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inquiries', function (Blueprint $table) {
            $table->id();
            $table->string('role', 10);                       // owner | seeker | investor
            $table->string('name', 120);
            $table->string('email', 120);
            $table->string('phone', 40)->nullable();
            $table->text('message')->nullable();
            $table->json('details')->nullable();              // the rest of the form
            $table->string('status', 10)->default('new');     // new | contacted | closed
            $table->timestamp('status_at')->nullable();
            $table->timestamps();
            $table->index(['status', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inquiries');
    }
};
