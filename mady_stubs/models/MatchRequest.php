<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MatchRequest extends Model
{
    protected $fillable = [
        'user_id',
        'mode',
        'role',
        'topic_type',
        'course_id',
        'topic',
        'starts_at',
        'duration_minutes',
        'radius_m',
        'squad_size',
        'latitude',
        'longitude',
        'status',
        'expires_at',
    ];

    protected $hidden = [
        'latitude',
        'longitude',
    ];

    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'expires_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function swipes(): HasMany
    {
        return $this->hasMany(MatchSwipe::class);
    }

    public function matches(): HasMany
    {
        return $this->hasMany(StudyMatch::class);
    }
}
