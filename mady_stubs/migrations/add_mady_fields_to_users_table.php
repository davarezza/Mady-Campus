<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('name')->nullable()->change();
            $table->string('password')->nullable()->change();

            // nullable agar aman untuk baris lama; wajib diisi lewat validasi saat register
            $table->foreignId('campus_id')->nullable()->constrained()->nullOnDelete();
            $table->string('google_id')->nullable()->unique();
            $table->string('username')->nullable()->unique();
            $table->foreignId('avatar_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('major_id')->nullable()->constrained()->nullOnDelete();
            $table->unsignedTinyInteger('semester')->nullable();
            $table->char('mbti', 4)->nullable();
            $table->enum('locale', ['en', 'id'])->default('id');
            $table->enum('theme', ['light', 'dark'])->default('light');
            $table->enum('role', ['student', 'admin'])->default('student');
            $table->timestamp('profile_completed_at')->nullable();
        });
    }

    public function down(): void
    {
        // name dan password dibiarkan nullable agar rollback tidak gagal pada data yang kosong
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('campus_id');
            $table->dropConstrainedForeignId('avatar_id');
            $table->dropConstrainedForeignId('major_id');
            $table->dropUnique(['google_id']);
            $table->dropUnique(['username']);
            $table->dropColumn(['google_id', 'username', 'semester', 'mbti', 'locale', 'theme', 'role', 'profile_completed_at']);
        });
    }
};
