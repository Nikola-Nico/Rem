<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // Confirmed money: one row per investor and category. 'pending' is reserved
    // and waiting for REM; 'locked' was locked by REM on the admin page.
    public function up(): void
    {
        Schema::create('commitments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('investor_id')->constrained()->cascadeOnDelete();
            $table->string('category');
            $table->string('project_id');
            $table->foreign('project_id')->references('id')->on('projects')->restrictOnDelete();
            $table->unsignedBigInteger('amount');
            $table->string('status', 10)->default('pending'); // pending | locked
            $table->timestamps();
            $table->unique(['investor_id', 'category']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('commitments');
    }
};
