<?php

namespace App\Models;

use App\Services\Matching\MatchRules;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MatchRequest extends Model
{
    private const NO_LOCATION = ['latitude' => null, 'longitude' => null, 'location_seen_at' => null];

    protected $fillable = [
        'user_id', 'mode', 'role', 'topic_type', 'course_id', 'topic', 'starts_at', 'duration_minutes',
        'radius_m', 'squad_size', 'latitude', 'longitude', 'location_seen_at', 'status', 'expires_at', 'criteria', 'campus_scope',
    ];

    protected $hidden = ['latitude', 'longitude'];

    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'expires_at' => 'datetime',
            'location_seen_at' => 'datetime',
            'criteria' => 'array',
        ];
    }

    public function scopeActive(Builder $query): void
    {
        $query->where('status', 'searching')->where('expires_at', '>', now());
    }

    public static function purgeStale(): void
    {
        static::where('status', 'searching')->where('expires_at', '<=', now())
            ->update(['status' => 'expired', ...self::NO_LOCATION]);

        static::where('location_seen_at', '<', now()->subMinutes(MatchRules::LOCATION_TTL_MINUTES))
            ->update(self::NO_LOCATION);
    }

    public function close(string $status): void
    {
        $this->update(['status' => $status, ...self::NO_LOCATION]);
    }

    public function usesFilter(string $filter): bool
    {
        return in_array($filter, $this->criteria['use'] ?? [], true);
    }

    public function hasFreshLocation(): bool
    {
        return $this->latitude !== null
            && $this->location_seen_at?->gt(now()->subMinutes(MatchRules::LOCATION_TTL_MINUTES));
    }

    public function canReach(MatchRequest $other): bool
    {
        return MatchRules::scopeAllows($this->user->campus_id, $this->campus_scope, $other->user->campus_id, $other->campus_scope);
    }

    public function hostedRoomId(): ?int
    {
        return $this->matches()->whereHas('room', fn ($query) => $query->where('type', 'squad')->where('owner_id', $this->user_id))
            ->value('room_id');
    }

    public function toScoringData(): array
    {
        $hasLocation = $this->hasFreshLocation();

        return [
            'role' => $this->role,
            'course_id' => $this->course_id,
            'topic' => $this->topic,
            'starts_at' => $this->starts_at->getTimestamp(),
            'duration' => $this->duration_minutes,
            'radius' => $this->radius_m,
            'lat' => $hasLocation ? (float) $this->latitude : null,
            'lng' => $hasLocation ? (float) $this->longitude : null,
            'use' => $this->criteria['use'] ?? [],
            'preferred_style_ids' => $this->criteria['learning_style_ids'] ?? [],
            'needed_skill_ids' => $this->criteria['skill_ids'] ?? [],
            'user_style_ids' => $this->user->learningStyles->modelKeys(),
            'user_skill_ids' => $this->user->skills->modelKeys(),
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
