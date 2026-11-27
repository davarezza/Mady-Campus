<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_learning_styles', function (Blueprint $table) {
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('learning_style_id')->constrained()->cascadeOnDelete();
            $table->primary(['user_id', 'learning_style_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_learning_styles');
    }
};
