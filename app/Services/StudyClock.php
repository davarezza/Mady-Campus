<?php

namespace App\Services;

use DateTimeImmutable;
use DateTimeZone;

class StudyClock
{
    public const TIMEZONE = 'Asia/Jakarta';

    public function now(): DateTimeImmutable
    {
        return new DateTimeImmutable('now', new DateTimeZone(self::TIMEZONE));
    }

    public function today(): string
    {
        return $this->now()->format('Y-m-d');
    }
}
