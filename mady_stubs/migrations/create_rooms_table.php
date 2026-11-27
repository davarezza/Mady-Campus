<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rooms', function (Blueprint $table) {
            $table->id();
            $table->foreignId('campus_id')->constrained()->cascadeOnDelete();
            $table->enum('type', ['private', 'squad', 'campus']);
            $table->string('name')->nullable();
            $table->foreignId('owner_id')->nullable()->constrained('users')->nullOnDelete();
            $table->enum('visibility', ['private', 'open'])->nullable();
            $table->unsignedTinyInteger('max_members')->nullable();
            $table->string('direct_key')->nullable()->unique();
            $table->string('location_name')->nullable();
            $table->timestamp('last_message_at')->nullable()->index();
            $table->index(['campus_id', 'type']);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rooms');
    }
};
