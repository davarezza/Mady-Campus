<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // dasar aturan "username hanya bisa diubah sekali tiap 30 hari"
            $table->timestamp('username_changed_at')->nullable();
        });

        // created_by kosong = data resmi dari dataset, terisi = tambahan pengguna
        Schema::table('skills', function (Blueprint $table) {
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
        });

        Schema::table('courses', function (Blueprint $table) {
            $table->enum('cluster', ['saintek', 'soshum'])->nullable()->change();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('users', fn (Blueprint $table) => $table->dropColumn('username_changed_at'));
        Schema::table('skills', fn (Blueprint $table) => $table->dropConstrainedForeignId('created_by'));
        // cluster dibiarkan nullable agar rollback tidak gagal pada data tambahan pengguna
        Schema::table('courses', fn (Blueprint $table) => $table->dropConstrainedForeignId('created_by'));
    }
};
