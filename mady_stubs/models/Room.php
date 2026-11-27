<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Room extends Model
{
    protected $fillable = [
        'campus_id',
        'type',
        'name',
        'owner_id',
        'visibility',
        'max_members',
        'direct_key',
        'location_name',
        'last_message_at',
    ];

    protected function casts(): array
    {
        return [
            'last_message_at' => 'datetime',
        ];
    }

    public function campus(): BelongsTo
    {
        return $this->belongsTo(Campus::class);
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function members(): HasMany
    {
        return $this->hasMany(RoomMember::class);
    }

    public function messages(): HasMany
    {
        return $this->hasMany(Message::class);
    }

    public function invitations(): HasMany
    {
        return $this->hasMany(RoomInvitation::class);
    }

    public function goals(): HasMany
    {
        return $this->hasMany(RoomGoal::class);
    }

    public function notes(): HasMany
    {
        return $this->hasMany(RoomNote::class);
    }

    public function meetings(): HasMany
    {
        return $this->hasMany(RoomMeeting::class);
    }

    public function checkins(): HasMany
    {
        return $this->hasMany(StudyCheckin::class);
    }

    public function streak(): HasOne
    {
        return $this->hasOne(RoomStreak::class);
    }
}
