<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('match_requests', function (Blueprint $table) {
            $table->enum('campus_scope', ['campus', 'all'])->default('campus');
        });

        // room tanpa campus_id berarti anggotanya lintas kampus
        Schema::table('rooms', function (Blueprint $table) {
            $table->unsignedBigInteger('campus_id')->nullable()->change();
        });
    }

    public function down(): void
    {
        // campus_id dibiarkan nullable agar rollback tidak gagal pada room lintas kampus
        Schema::table('match_requests', fn (Blueprint $table) => $table->dropColumn('campus_scope'));
    }
};
