<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('match_requests', function (Blueprint $table) {
            // filter yang dipilih, tipe belajar yang dicari, dan skill yang dibutuhkan
            $table->json('criteria')->nullable();
            $table->timestamp('location_seen_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('match_requests', fn (Blueprint $table) => $table->dropColumn(['criteria', 'location_seen_at']));
    }
};
