<?php

namespace App\Services;

use DateTimeImmutable;

/** Hitungan streak murni (tanpa database) supaya mudah dites. Semua tanggal berformat Y-m-d. */
final class StreakCalculator
{
    /**
     * Streak pribadi: hari berurutan yang punya minimal satu check-in.
     *
     * @param  string[]  $dates
     * @return array{current:int, longest:int, week:array<int, array{date:string, done:bool, isToday:bool}>}
     */
    public static function personal(array $dates, string $today): array
    {
        // tanggal "masa depan" bisa tersisa setelah uji simulasi waktu, jadi diabaikan
        $done = array_flip(array_filter($dates, fn (string $date) => $date <= $today));
        $days = array_keys($done);
        sort($days);

        $longest = $run = 0;
        $previous = null;

        foreach ($days as $day) {
            $run = $previous !== null && self::shift($previous, 1) === $day ? $run + 1 : 1;
            $longest = max($longest, $run);
            $previous = $day;
        }

        // hari ini belum check-in tidak memutus streak sampai harinya habis
        $cursor = isset($done[$today]) ? $today : self::shift($today, -1);
        $current = 0;

        while (isset($done[$cursor])) {
            $current++;
            $cursor = self::shift($cursor, -1);
        }

        $monday = self::shift($today, 1 - (int) (new DateTimeImmutable($today))->format('N'));

        $week = array_map(function (int $offset) use ($monday, $today, $done) {
            $date = self::shift($monday, $offset);

            return ['date' => $date, 'done' => isset($done[$date]), 'isToday' => $date === $today];
        }, range(0, 6));

        return ['current' => $current, 'longest' => $longest, 'week' => $week];
    }

    /**
     * Lencana streak sebuah room.
     * done = semua anggota sudah check-in; progress = baru sebagian;
     * at_risk = belum ada yang check-in padahal streak masih hidup; idle = tidak ada streak.
     *
     * @return array{status:string, count:int}
     */
    public static function room(int $count, ?string $lastCompleted, int $checkedIn, int $members, string $today): array
    {
        $alive = $lastCompleted !== null && $lastCompleted >= self::shift($today, -1);
        $count = $alive ? $count : 0;

        $status = match (true) {
            $lastCompleted === $today || ($members > 0 && $checkedIn >= $members) => 'done',
            $checkedIn > 0 => 'progress',
            $count > 0 => 'at_risk',
            default => 'idle',
        };

        return ['status' => $status, 'count' => $count];
    }

    private static function shift(string $date, int $days): string
    {
        return (new DateTimeImmutable($date))->modify(sprintf('%+d days', $days))->format('Y-m-d');
    }
}
