<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('match_swipes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('match_request_id')->constrained()->cascadeOnDelete();
            $table->foreignId('target_user_id')->constrained('users')->cascadeOnDelete();
            $table->enum('direction', ['like', 'pass']);
            $table->unsignedTinyInteger('score');
            $table->json('score_breakdown')->nullable();
            $table->unique(['match_request_id', 'target_user_id']);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('match_swipes');
    }
};
