<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('investors', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();               // INV-1042
            $table->string('name', 60);
            $table->string('email', 80)->nullable()->unique();
            $table->string('phone', 30)->nullable();
            $table->unsignedBigInteger('capital')->default(0); // whole euros
            $table->string('privacy', 10)->default('anon');   // anon | visible
            $table->string('access_token', 64)->unique();     // personal link
            $table->json('draft')->nullable();                // unconfirmed plan: {cat: {on, pct, project}}
            $table->boolean('change_request')->default(false);
            $table->date('confirmed_at')->nullable();
            $table->timestamps();
            $table->softDeletes();                            // removed accounts keep their plans
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('investors');
    }
};
