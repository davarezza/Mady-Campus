<?php

namespace App\DevTools;

use App\Models\User;
use App\Services\StudyDays;

/**
 * Menambahkan hari belajar tiruan ke data asli. Disimpan di sesi login saja:
 * tidak butuh room, tidak menulis ke database, dan hilang saat logout.
 */
class SimulatedStudyDays extends StudyDays
{
    public static function sessionKey(User $user): string
    {
        return "devtools.study_days.{$user->id}";
    }

    public function for(User $user): array
    {
        return array_values(array_unique([...parent::for($user), ...session(self::sessionKey($user), [])]));
    }
}
