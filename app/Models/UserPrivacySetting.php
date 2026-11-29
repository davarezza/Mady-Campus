<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserPrivacySetting extends Model
{
    protected $primaryKey = 'user_id';

    public $incrementing = false;

    protected $fillable = [
        'user_id',
        'share_location',
        'share_calendar',
        'streak_reminders',
        'friend_nudges',
    ];

    protected function casts(): array
    {
        return [
            'share_location' => 'boolean',
            'share_calendar' => 'boolean',
            'streak_reminders' => 'boolean',
            'friend_nudges' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
