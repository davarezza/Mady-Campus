<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('message_reactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('message_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $emoji = $table->string('emoji', 32);

            // collation biner agar emoji yang berbeda tidak dianggap sama oleh MySQL
            if (in_array(Schema::getConnection()->getDriverName(), ['mysql', 'mariadb'])) {
                $emoji->collation('utf8mb4_bin');
            }

            $table->timestamps();
            $table->unique(['message_id', 'user_id', 'emoji']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('message_reactions');
    }
};
