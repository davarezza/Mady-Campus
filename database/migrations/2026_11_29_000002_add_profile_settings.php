<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('user_privacy_settings', function (Blueprint $table) {
            // null = belum pernah memilih; false = sengaja dimatikan pengguna
            $table->boolean('share_location')->nullable()->default(null)->change();
            $table->boolean('streak_reminders')->default(true);
            $table->boolean('friend_nudges')->default(true);
        });
    }

    public function down(): void
    {
        DB::table('user_privacy_settings')->whereNull('share_location')->update(['share_location' => false]);

        Schema::table('user_privacy_settings', function (Blueprint $table) {
            $table->boolean('share_location')->default(false)->change();
            $table->dropColumn(['streak_reminders', 'friend_nudges']);
        });
    }
};
