<?php

namespace App\Services\Matching;

use App\Models\MatchRequest;
use App\Models\RoomMember;
use App\Models\StudyMatch;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class CandidateFinder
{
    public function __construct(private MatchScorer $scorer) {}

    /**
     * Kandidat harus sedang mencari, jangkauan kampusnya cocok, perannya berpasangan,
     * dan lolos filter KEDUA pihak. Diurutkan dari skor tertinggi.
     *
     * @return Collection<int, array{request:MatchRequest, result:array}>
     */
    public function find(MatchRequest $mine): Collection
    {
        $mine->loadMissing('user.skills', 'user.learningStyles');
        $viewer = $mine->toScoringData();

        $roomId = $mine->mode === 'squad' ? $mine->hostedRoomId() : null;
        $memberIds = $roomId ? RoomMember::where('room_id', $roomId)->whereNull('left_at')->pluck('user_id') : collect();

        return MatchRequest::query()
            ->active()
            ->where('mode', $mine->mode)
            ->where('role', MatchRules::PARTNER_ROLES[$mine->role])
            ->where('user_id', '!=', $mine->user_id)
            ->whereNotIn('user_id', $memberIds)
            // sekampus, atau keduanya memilih semua kampus
            ->where(function (Builder $query) use ($mine) {
                $query->whereHas('user', fn (Builder $user) => $user->where('campus_id', $mine->user->campus_id));

                if ($mine->campus_scope === 'all') {
                    $query->orWhere('campus_scope', 'all');
                }
            })
            ->with(['user.avatar', 'user.campus', 'user.major', 'user.skills', 'user.learningStyles'])
            ->get()
            // dua squad yang sudah punya room tidak digabungkan,
            // dan squad yang sudah kita ikuti tidak ditawarkan lagi
            ->reject(function (MatchRequest $other) use ($mine, $roomId) {
                $theirRoomId = $mine->mode === 'squad' ? $other->hostedRoomId() : null;

                return $theirRoomId && ($roomId || RoomMember::where('room_id', $theirRoomId)
                    ->where('user_id', $mine->user_id)->whereNull('left_at')->exists());
            })
            ->filter(fn (MatchRequest $other) => $this->squadAllows($mine, $other, $roomId))
            ->map(function (MatchRequest $other) use ($viewer) {
                $candidate = $other->toScoringData();
                $result = $this->scorer->score($viewer, $candidate);

                return $result && $this->scorer->score($candidate, $viewer)
                    ? ['request' => $other, 'result' => $result]
                    : null;
            })
            ->filter()
            ->sortByDesc('result.score')
            ->values();
    }

    /** Di squad, pendatang baru harus cocok jangkauannya dengan SETIAP anggota, bukan hanya host. */
    private function squadAllows(MatchRequest $mine, MatchRequest $other, ?int $myRoomId): bool
    {
        if ($mine->mode !== 'squad') {
            return true;
        }

        $roomId = $myRoomId ?? $other->hostedRoomId();

        if (! $roomId) {
            return true;
        }

        $newcomer = $myRoomId ? $other : $mine;

        return StudyMatch::where('room_id', $roomId)
            ->with('matchRequest.user')
            ->get()
            ->pluck('matchRequest')
            ->unique('id')
            // pencarian milik anggota yang sudah keluar dari room tidak ikut dihitung
            ->filter(fn (MatchRequest $member) => RoomMember::where('room_id', $roomId)
                ->where('user_id', $member->user_id)->whereNull('left_at')->exists())
            ->every(fn (MatchRequest $member) => $newcomer->canReach($member));
    }
}
