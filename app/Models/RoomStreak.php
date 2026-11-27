<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RoomStreak extends Model
{
    protected $fillable = [
        'room_id',
        'current_count',
        'longest_count',
        'last_completed_date',
    ];

    protected function casts(): array
    {
        return [
            'last_completed_date' => 'date',
        ];
    }

    public function room(): BelongsTo
    {
        return $this->belongsTo(Room::class);
    }
}
