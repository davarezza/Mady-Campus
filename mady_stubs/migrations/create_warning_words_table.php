<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('warning_words', function (Blueprint $table) {
            $table->id();
            $table->string('word');
            $table->enum('language', ['id', 'en']);
            $table->enum('action', ['warn', 'block', 'flag'])->default('warn');
            $table->boolean('is_active')->default(true);
            $table->unique(['word', 'language']);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('warning_words');
    }
};
