<?php

namespace App\Services;

use DateTimeImmutable;
use DateTimeInterface;

final class UsernamePolicy
{
    public const COOLDOWN_DAYS = 30;

    public static function lockedUntil(DateTimeInterface|string|null $changedAt, ?DateTimeInterface $now = null): ?DateTimeImmutable
    {
        if ($changedAt === null) {
            return null;
        }

        $changed = is_string($changedAt) ? new DateTimeImmutable($changedAt) : DateTimeImmutable::createFromInterface($changedAt);
        $unlocksAt = $changed->modify('+'.self::COOLDOWN_DAYS.' days');

        return $unlocksAt > ($now ?? new DateTimeImmutable) ? $unlocksAt : null;
    }
}
