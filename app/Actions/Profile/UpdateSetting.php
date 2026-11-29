<?php

namespace App\Actions\Profile;

use App\Models\MatchRequest;
use App\Models\User;
use App\Models\UserPrivacySetting;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class UpdateSetting
{
    public const KEYS = ['share_location', 'share_calendar', 'streak_reminders', 'friend_nudges'];

    public function handle(User $user, string $key, bool $value): void
    {
        if ($key === 'share_calendar' && $value && ! $user->calendarConnection()->exists()) {
            throw ValidationException::withMessages(['value' => 'Hubungkan Google Calendar terlebih dahulu.']);
        }

        DB::transaction(function () use ($user, $key, $value) {
            UserPrivacySetting::updateOrCreate(['user_id' => $user->id], [$key => $value]);

            if ($key === 'share_location' && ! $value) {
                $this->stopSharingLocation($user);
            }
        });
    }

    /** Mematikan lokasi berlaku saat itu juga: pencarian berbasis jarak dihentikan dan koordinatnya dihapus. */
    private function stopSharingLocation(User $user): void
    {
        MatchRequest::where('user_id', $user->id)
            ->where('status', 'searching')
            ->get()
            ->filter(fn (MatchRequest $request) => $request->usesFilter('distance'))
            ->each->close('cancelled');

        // sisa koordinat di baris lain ikut dibersihkan
        MatchRequest::where('user_id', $user->id)
            ->update(['latitude' => null, 'longitude' => null, 'location_seen_at' => null]);
    }
}
