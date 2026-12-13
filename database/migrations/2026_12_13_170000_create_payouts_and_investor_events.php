<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // What each investor got back when a project finished: their realized results.
        Schema::create('payouts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('investor_id')->constrained()->cascadeOnDelete();
            $table->string('project_id');
            $table->foreign('project_id')->references('id')->on('projects')->restrictOnDelete();
            $table->string('category');
            $table->unsignedBigInteger('amount');            // money that was in the project
            $table->unsignedBigInteger('gain')->default(0);  // return paid on top
            $table->boolean('approved')->default(true);      // false: only reserved, returned without gain
            $table->timestamp('paid_at');
            $table->timestamps();
        });

        // Each investor's own activity feed on the dashboard.
        Schema::create('investor_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('investor_id')->constrained()->cascadeOnDelete();
            $table->string('type', 20);    // opened, confirmed, approved, funds, change, withdrawn, released, kept, payout
            $table->string('title');
            $table->string('detail', 600)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('investor_events');
        Schema::dropIfExists('payouts');
    }
};
