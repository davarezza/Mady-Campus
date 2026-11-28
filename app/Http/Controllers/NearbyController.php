<?php

namespace App\Http\Controllers;

use App\Models\MatchRequest;
use App\Services\Matching\MatchRules;
use App\Services\Matching\MatchScorer;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class NearbyController extends Controller
{
    // 3 desimal kira-kira kisi 110 meter, jadi titik asli tidak pernah dikirim
    private const COORDINATE_PRECISION = 3;

    public function __invoke(Request $request, MatchScorer $scorer): JsonResponse
    {
        $data = $request->validate([
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'radius' => ['required', Rule::in(MatchRules::RADIUS_OPTIONS)],
        ]);

        MatchRequest::purgeStale();

        // lokasi peminta hanya dipakai untuk menghitung dan tidak disimpan
        $viewer = ['lat' => (float) $data['latitude'], 'lng' => (float) $data['longitude']];
        $user = $request->user();

        // kampus lain hanya terlihat jika peminta juga sedang mencari di semua kampus
        $seesAllCampuses = MatchRequest::where('user_id', $user->id)->active()->where('campus_scope', 'all')->exists();

        $peers = MatchRequest::query()
            ->active()
            ->whereNotNull('latitude')
            ->where('user_id', '!=', $user->id)
            ->where(function (Builder $query) use ($user, $seesAllCampuses) {
                $query->whereHas('user', fn (Builder $peer) => $peer->where('campus_id', $user->campus_id));

                if ($seesAllCampuses) {
                    $query->orWhere('campus_scope', 'all');
                }
            })
            ->whereHas('user.privacySetting', fn (Builder $setting) => $setting->where('share_location', true))
            ->with('user.avatar')
            ->limit(100)
            ->get()
            ->filter(function (MatchRequest $peer) use ($scorer, $viewer, $data) {
                $distance = $scorer->distance($viewer, ['lat' => (float) $peer->latitude, 'lng' => (float) $peer->longitude]);

                return $distance <= min((int) $data['radius'], $peer->radius_m);
            })
            ->map(fn (MatchRequest $peer) => [
                'key' => $peer->id,
                'avatar' => $peer->user->avatar?->image_path,
                'latitude' => round((float) $peer->latitude, self::COORDINATE_PRECISION),
                'longitude' => round((float) $peer->longitude, self::COORDINATE_PRECISION),
            ])
            ->values();

        return response()->json(['peers' => $peers]);
    }
}
