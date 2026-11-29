<?php

namespace App\Http\Controllers\Profile;

use App\Http\Controllers\Controller;
use App\Models\RoomMember;
use App\Models\StudyMatch;
use App\Models\User;
use App\Services\StreakCalculator;
use App\Services\StudyClock;
use App\Services\StudyDays;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Halaman profil milik sendiri (hanya lihat). */
class ProfileViewController extends Controller
{
    public function __invoke(Request $request, StudyClock $clock, StudyDays $studyDays): Response
    {
        $user = $request->user()->load('avatar', 'campus', 'major', 'courses', 'skills', 'learningStyles', 'privacySetting', 'calendarConnection');
        $settings = $user->privacySetting;
        $today = $clock->today();

        return Inertia::render('Profile/Show', [
            'profile' => [
                'name' => $user->name,
                'username' => $user->username,
                'avatar' => $user->avatar?->image_path,
                'campus' => $user->campus?->name,
                'major' => $user->major?->name,
                'semester' => $user->semester,
                'mbti' => $user->mbti,
                'learningStyles' => $user->learningStyles->map->only(['id', 'name'])->values(),
                'skills' => $user->skills->map->only(['id', 'name'])->values(),
                'courses' => $user->courses->map->only(['id', 'name'])->values(),
            ],
            'justSaved' => (bool) $request->session()->get('profile_saved'),
            // jumlah orang berbeda yang pernah match, bukan jumlah pencarian
            'matchCount' => StudyMatch::whereHas('matchRequest', fn (Builder $query) => $query->where('user_id', $user->id))
                ->distinct()
                ->count('matched_user_id'),
            'streak' => StreakCalculator::personal($studyDays->for($user), $today),
            'roomStreaks' => $this->roomStreaks($user, $today),
            'calendarConnected' => $user->calendarConnection !== null,
            'settings' => [
                'share_location' => (bool) $settings?->share_location,
                'share_calendar' => (bool) $settings?->share_calendar,
                'streak_reminders' => $settings?->streak_reminders ?? true,
                'friend_nudges' => $settings?->friend_nudges ?? true,
            ],
        ]);
    }

    private function roomStreaks(User $user, string $today): array
    {
        return RoomMember::query()
            ->where('user_id', $user->id)
            ->whereNull('left_at')
            ->whereHas('room.streak')
            ->with([
                'room.streak',
                'room.members' => fn ($query) => $query->whereNull('left_at')->with('user.avatar'),
                'room.checkins' => fn ($query) => $query->whereDate('study_date', $today),
            ])
            ->get()
            ->map(function (RoomMember $membership) use ($user, $today) {
                $room = $membership->room;
                $other = $room->members->firstWhere('user_id', '!=', $user->id)?->user;
                $isPrivate = $room->type === 'private';
                $checkedIn = $room->checkins->whereIn('user_id', $room->members->pluck('user_id'))->unique('user_id')->count();

                return [
                    'id' => $room->id,
                    'name' => $isPrivate ? $other?->name : $room->name,
                    'avatar' => $other?->avatar?->image_path,
                    'checkedIn' => $checkedIn,
                    'members' => $room->members->count(),
                    ...StreakCalculator::room(
                        $room->streak->current_count,
                        $room->streak->last_completed_date?->format('Y-m-d'),
                        $checkedIn,
                        $room->members->count(),
                        $today,
                    ),
                ];
            })
            ->values()
            ->all();
    }
}
