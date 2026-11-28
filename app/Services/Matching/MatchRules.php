<?php

namespace App\Services\Matching;

/** Satu tempat untuk aturan matching: peran, filter, dan bobot skor. */
final class MatchRules
{
    // peran => peran pasangan yang dicari
    public const PARTNER_ROLES = [
        'study_partner' => 'study_partner',
        'find_tutor' => 'offer_tutor',
        'offer_tutor' => 'find_tutor',
        'teammate' => 'teammate',
    ];

    public const CAMPUS_SCOPES = ['campus', 'all'];

    public const STUDY_WEIGHTS = [
        'course' => 35,
        'learning_style' => 25,
        'distance' => 20,
        'schedule' => 20,
    ];

    public const COMPETITION_WEIGHTS = [
        'skills' => 35,
        'field' => 30,
        'distance' => 15,
        'schedule' => 20,
    ];

    public const RADIUS_OPTIONS = [250, 500, 1000, 2000];

    /** Lokasi yang lebih lama dari ini dianggap tidak berlaku. */
    public const LOCATION_TTL_MINUTES = 15;

    /** Sekampus selalu boleh; beda kampus hanya jika KEDUA pihak memilih semua kampus. */
    public static function scopeAllows(?int $campusA, string $scopeA, ?int $campusB, string $scopeB): bool
    {
        return ($campusA !== null && $campusA === $campusB) || ($scopeA === 'all' && $scopeB === 'all');
    }

    public static function topicType(string $role): string
    {
        return $role === 'teammate' ? 'competition' : 'course';
    }

    public static function weights(string $role): array
    {
        return $role === 'teammate' ? self::COMPETITION_WEIGHTS : self::STUDY_WEIGHTS;
    }
}
