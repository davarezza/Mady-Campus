<?php

namespace App\Actions\Matching;

use App\Models\MatchRequest;
use App\Models\MatchSwipe;
use App\Models\Room;
use App\Services\Matching\CandidateFinder;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SwipeCandidate
{
    public function __construct(private CandidateFinder $finder, private ConnectMatch $connectMatch) {}

    /** @return Room|null room terisi jika swipe ini menghasilkan match */
    public function handle(MatchRequest $mine, int $targetUserId, string $direction): ?Room
    {
        return DB::transaction(function () use ($mine, $targetUserId, $direction) {
            // hanya kandidat yang memang lolos yang boleh di-swipe
            $candidate = $this->finder->find($mine)->firstWhere('request.user_id', $targetUserId)
                ?? $this->unavailable();

            // kunci dengan urutan id yang konsisten untuk mencegah match ganda dan deadlock
            $locked = MatchRequest::whereKey([$mine->id, $candidate['request']->id])
                ->orderBy('id')->lockForUpdate()->get()->keyBy('id');

            if ($locked->contains(fn (MatchRequest $request) => $request->status !== 'searching')) {
                $this->unavailable();
            }

            $mine = $locked[$mine->id];
            $theirs = $locked[$candidate['request']->id];

            MatchSwipe::updateOrCreate(
                ['match_request_id' => $mine->id, 'target_user_id' => $targetUserId],
                [
                    'direction' => $direction,
                    'score' => $candidate['result']['score'],
                    'score_breakdown' => $candidate['result']['breakdown'],
                ],
            );

            if ($direction !== 'like') {
                return null;
            }

            $theirLike = MatchSwipe::where('match_request_id', $theirs->id)
                ->where('target_user_id', $mine->user_id)
                ->where('direction', 'like')
                ->first();

            return $theirLike
                ? $this->connectMatch->handle($mine, $theirs, $candidate['result']['score'], $theirLike->score)
                : null;
        });
    }

    private function unavailable(): never
    {
        throw ValidationException::withMessages(['swipe' => 'Kandidat ini sudah tidak tersedia.']);
    }
}
