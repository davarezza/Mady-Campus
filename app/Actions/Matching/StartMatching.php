<?php

namespace App\Actions\Matching;

use App\Models\MatchRequest;
use App\Models\User;
use App\Models\UserPrivacySetting;
use Illuminate\Support\Arr;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class StartMatching
{
    public function handle(User $user, array $data): MatchRequest
    {
        MatchRequest::purgeStale();

        return DB::transaction(function () use ($user, $data) {
            // satu pengguna hanya punya satu pencarian aktif
            MatchRequest::where('user_id', $user->id)->active()->get()->each->close('cancelled');

            $startsAt = Carbon::parse($data['starts_at'])->utc();
            $usesDistance = in_array('distance', $data['use'], true);

            if ($usesDistance) {
                $this->allowLocationSharing($user);
            }

            return MatchRequest::create([
                ...Arr::only($data, ['mode', 'role', 'course_id', 'topic', 'duration_minutes', 'radius_m', 'campus_scope']),
                'user_id' => $user->id,
                'squad_size' => $data['mode'] === 'squad' ? $data['squad_size'] : null,
                'starts_at' => $startsAt,
                'expires_at' => $startsAt->copy()->addMinutes((int) $data['duration_minutes']),
                'latitude' => $usesDistance ? $data['latitude'] : null,
                'longitude' => $usesDistance ? $data['longitude'] : null,
                'location_seen_at' => $usesDistance ? now() : null,
                'status' => 'searching',
                'criteria' => [
                    'use' => array_values($data['use']),
                    'learning_style_ids' => array_map('intval', $data['learning_style_ids'] ?? []),
                    'skill_ids' => array_map('intval', $data['skill_ids'] ?? []),
                ],
            ]);
        });
    }

    /** Pilihan "mati" dari halaman Profil dihormati; tidak boleh dinyalakan diam-diam. */
    private function allowLocationSharing(User $user): void
    {
        $setting = UserPrivacySetting::firstOrNew(['user_id' => $user->id]);

        if ($setting->share_location === false) {
            throw ValidationException::withMessages([
                'use' => 'Location sharing sedang mati. Nyalakan di Profil atau matikan filter jarak.',
            ]);
        }

        $setting->fill(['share_location' => true])->save();
    }
}
