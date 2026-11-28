<?php

namespace App\Actions\Matching;

use App\Models\MatchRequest;
use App\Models\Room;
use App\Models\RoomMember;
use App\Models\StudyMatch;
use Illuminate\Validation\ValidationException;

/** Dipanggil di dalam transaksi SwipeCandidate setelah kedua pihak saling like. */
class ConnectMatch
{
    public function handle(MatchRequest $mine, MatchRequest $theirs, int $myScore, int $theirScore): Room
    {
        $room = $mine->mode === 'duo'
            ? $this->connectDuo($mine, $theirs)
            : $this->connectSquad($mine, $theirs);

        $this->record($mine, $theirs, $room, $myScore);
        $this->record($theirs, $mine, $room, $theirScore);
        $this->closeFinished($mine, $theirs, $room);

        return $room;
    }

    private function connectDuo(MatchRequest $mine, MatchRequest $theirs): Room
    {
        $pair = [$mine->user_id, $theirs->user_id];
        sort($pair);

        $room = Room::firstOrCreate(
            ['direct_key' => implode('_', $pair)],
            ['campus_id' => $this->sharedCampusId($mine, $theirs), 'type' => 'private', 'max_members' => 2, 'last_message_at' => now()],
        );

        $this->join($room, $mine->user_id);
        $this->join($room, $theirs->user_id);

        return $room;
    }

    private function connectSquad(MatchRequest $mine, MatchRequest $theirs): Room
    {
        // host: yang sudah punya room; jika belum ada, pencarian yang dibuat lebih dulu
        $host = match (true) {
            (bool) $mine->hostedRoomId() => $mine,
            (bool) $theirs->hostedRoomId() => $theirs,
            default => $mine->id < $theirs->id ? $mine : $theirs,
        };
        $guest = $host->is($mine) ? $theirs : $mine;

        $roomId = $host->hostedRoomId();
        $room = $roomId ? Room::findOrFail($roomId) : Room::create([
            'campus_id' => $host->user->campus_id,
            'type' => 'squad',
            'name' => str($host->topic)->limit(40, '').' Squad',
            'owner_id' => $host->user_id,
            'visibility' => 'private',
            'max_members' => $host->squad_size,
            'last_message_at' => now(),
        ]);

        if ($this->memberCount($room) >= $room->max_members) {
            throw ValidationException::withMessages(['swipe' => 'Squad ini sudah penuh.']);
        }

        // squad yang awalnya satu kampus berubah menjadi lintas kampus
        if ($room->campus_id !== null && $room->campus_id !== $guest->user->campus_id) {
            $room->update(['campus_id' => null]);
        }

        $this->join($room, $host->user_id, 'owner');
        $this->join($room, $guest->user_id);

        return $room;
    }

    private function sharedCampusId(MatchRequest $a, MatchRequest $b): ?int
    {
        return $a->user->campus_id === $b->user->campus_id ? $a->user->campus_id : null;
    }

    private function join(Room $room, int $userId, string $role = 'member'): void
    {
        RoomMember::updateOrCreate(
            ['room_id' => $room->id, 'user_id' => $userId],
            ['role' => $role, 'joined_at' => now(), 'left_at' => null],
        );
    }

    private function record(MatchRequest $from, MatchRequest $to, Room $room, int $score): void
    {
        StudyMatch::create([
            'match_request_id' => $from->id,
            'matched_user_id' => $to->user_id,
            'room_id' => $room->id,
            'score' => $score,
            'matched_at' => now(),
        ]);
    }

    private function closeFinished(MatchRequest $mine, MatchRequest $theirs, Room $room): void
    {
        $isFull = $this->memberCount($room) >= $room->max_members;

        foreach ([$mine, $theirs] as $request) {
            // host squad terus mencari sampai anggotanya penuh
            if ($room->type === 'private' || $request->user_id !== $room->owner_id || $isFull) {
                $request->close('matched');
            }
        }
    }

    private function memberCount(Room $room): int
    {
        return RoomMember::where('room_id', $room->id)->whereNull('left_at')->count();
    }
}
