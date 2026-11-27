<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('match_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->enum('mode', ['duo', 'squad']);
            $table->string('role');
            $table->enum('topic_type', ['course', 'competition']);
            $table->foreignId('course_id')->nullable()->constrained()->nullOnDelete();
            $table->string('topic');
            $table->dateTime('starts_at');
            $table->unsignedSmallInteger('duration_minutes');
            $table->unsignedInteger('radius_m');
            $table->unsignedTinyInteger('squad_size')->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->enum('status', ['searching', 'matched', 'cancelled', 'expired'])->default('searching');
            $table->dateTime('expires_at');
            $table->index(['status', 'mode', 'expires_at']);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('match_requests');
    }
};
