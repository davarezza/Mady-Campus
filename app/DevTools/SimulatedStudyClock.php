<?php

namespace App\DevTools;

use App\Services\StudyClock;
use DateTimeImmutable;

/**
 * Waktu palsu disimpan per sesi login dan hanya dibaca hitungan streak.
 * Waktu aplikasi lainnya (matching, kedaluwarsa, lokasi) tidak berubah,
 * jadi data pengguna lain tidak terpengaruh.
 */
class SimulatedStudyClock extends StudyClock
{
    public const SESSION_KEY = 'devtools.clock_offset';

    public function now(): DateTimeImmutable
    {
        return parent::now()->modify(sprintf('%+d seconds', (int) session(self::SESSION_KEY, 0)));
    }
}
