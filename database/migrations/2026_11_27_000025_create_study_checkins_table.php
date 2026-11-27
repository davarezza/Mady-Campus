<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('study_checkins', function (Blueprint $table) {
            $table->id();
            $table->foreignId('room_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->date('study_date');
            $table->unique(['room_id', 'user_id', 'study_date']);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('study_checkins');
    }
};
