<?php

namespace App\Services;

use App\Models\StudyCheckin;
use App\Models\User;

/** Sumber tanggal belajar seorang pengguna untuk hitungan streak pribadi. */
class StudyDays
{
    /** @return string[] tanggal unik berformat Y-m-d */
    public function for(User $user): array
    {
        return StudyCheckin::where('user_id', $user->id)->get()
            ->map(fn (StudyCheckin $checkin) => $checkin->study_date->format('Y-m-d'))
            ->unique()
            ->values()
            ->all();
    }
}
