<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->string('id')->primary();                  // slug, e.g. grand-river
            $table->string('cat');                            // category id from config/rem.php
            $table->string('name');
            $table->string('tag');
            $table->string('place');
            $table->unsignedBigInteger('invest');
            $table->unsignedBigInteger('value');
            $table->unsignedTinyInteger('progress')->default(0);
            $table->decimal('target', 5, 1)->nullable();      // target return, percent
            $table->unsignedSmallInteger('months')->nullable(); // realized: months to sale
            $table->string('img');
            $table->string('status', 10)->default('active');  // active | realized
            $table->timestamp('finished_at')->nullable();
            $table->unsignedInteger('sort')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
};
