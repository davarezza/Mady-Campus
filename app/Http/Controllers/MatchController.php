<?php

namespace App\Http\Controllers;

use App\Actions\Matching\StartMatching;
use App\Actions\Matching\SwipeCandidate;
use App\Http\Requests\Matching\StartMatchingRequest;
use App\Models\Course;
use App\Models\LearningStyle;
use App\Models\MatchRequest;
use App\Models\Skill;
use App\Models\User;
use App\Services\Matching\CandidateFinder;
use App\Services\Matching\MatchRules;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class MatchController extends Controller
{
    // jarak dibulatkan agar posisi orang lain sulit dilacak
    private const DISTANCE_STEP = 50;

    public function create(Request $request): Response
    {
        $user = $request->user()->load('courses', 'learningStyles');

        return Inertia::render('Match/Setup', [
            'mode' => $request->query('mode') === 'squad' ? 'squad' : 'duo',
            'courses' => $this->courseOptions($user),
            'skills' => Skill::official()->orderBy('id')->get(['id', 'name']),
            'learningStyles' => LearningStyle::orderBy('id')->get(['id', 'name']),
            'myLearningStyleIds' => $user->learningStyles->modelKeys(),
            'filtersByRole' => collect(MatchRules::PARTNER_ROLES)->keys()
                ->mapWithKeys(fn (string $role) => [$role => array_keys(MatchRules::weights($role))]),
            'radiusOptions' => MatchRules::RADIUS_OPTIONS,
        ]);
    }

    public function store(StartMatchingRequest $request, StartMatching $startMatching): RedirectResponse
    {
        $matchRequest = $startMatching->handle($request->user(), $request->validated());

        return redirect()->route('match.show', $matchRequest);
    }

    public function show(Request $request, MatchRequest $matchRequest, CandidateFinder $finder): Response
    {
        $this->ensureOwner($request, $matchRequest);
        MatchRequest::purgeStale();
        $matchRequest->refresh();

        return Inertia::render('Match/Deck', [
            'matchRequest' => [
                ...$matchRequest->only(['id', 'mode', 'role', 'topic', 'status', 'radius_m', 'campus_scope']),
                'starts_at' => $matchRequest->starts_at->toIso8601String(),
                'usesDistance' => $matchRequest->usesFilter('distance'),
                'hasLocation' => $matchRequest->hasFreshLocation(),
            ],
            'candidates' => $matchRequest->status === 'searching' ? $this->deck($matchRequest, $finder) : [],
            'matchedRoom' => $matchRequest->matches()->with('room')->latest('id')->first()?->room->only(['id', 'type', 'name']),
        ]);
    }

    public function swipe(Request $request, MatchRequest $matchRequest, SwipeCandidate $swipeCandidate): RedirectResponse
    {
        $this->ensureOwner($request, $matchRequest);

        $data = $request->validate([
            'user_id' => ['required', 'integer'],
            'direction' => ['required', Rule::in(['like', 'pass'])],
        ]);

        $swipeCandidate->handle($matchRequest, (int) $data['user_id'], $data['direction']);

        return back();
    }

    public function updateLocation(Request $request, MatchRequest $matchRequest): HttpResponse
    {
        $this->ensureOwner($request, $matchRequest);

        $data = $request->validate([
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
        ]);

        if ($matchRequest->status === 'searching' && $matchRequest->usesFilter('distance')) {
            $matchRequest->update([...$data, 'location_seen_at' => now()]);
        }

        return response()->noContent();
    }

    public function destroy(Request $request, MatchRequest $matchRequest): RedirectResponse
    {
        $this->ensureOwner($request, $matchRequest);

        if ($matchRequest->status === 'searching') {
            $matchRequest->close('cancelled');
        }

        return redirect()->route('home');
    }

    /** Mata kuliah resmi + tambahan milik sendiri; yang dipilih saat onboarding paling atas. */
    private function courseOptions(User $user): Collection
    {
        $myCourseIds = $user->courses->modelKeys();

        return Course::query()
            ->where(fn (Builder $query) => $query->whereNull('created_by')->orWhereIn('id', $myCourseIds))
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn (Course $course) => [
                'id' => $course->id,
                'name' => $course->name,
                'mine' => in_array($course->id, $myCourseIds, true),
            ])
            ->sortByDesc('mine')
            ->values();
    }

    private function deck(MatchRequest $matchRequest, CandidateFinder $finder): array
    {
        $swiped = $matchRequest->swipes()->pluck('target_user_id');

        $myCampusId = $matchRequest->user->campus_id;

        return $finder->find($matchRequest)
            ->reject(fn (array $item) => $swiped->contains($item['request']->user_id))
            ->take(20)
            ->map(function (array $item) use ($myCampusId) {
                $user = $item['request']->user;
                $distance = $item['result']['distance'];

                return [
                    'userId' => $user->id,
                    'name' => $user->name,
                    'username' => $user->username,
                    'avatar' => $user->avatar?->image_path,
                    'campus' => $user->campus?->name,
                    'isOtherCampus' => $user->campus_id !== $myCampusId,
                    'major' => $user->major?->name,
                    'semester' => $user->semester,
                    'topic' => $item['request']->topic,
                    'skills' => $user->skills->pluck('name')->take(4),
                    'learningStyles' => $user->learningStyles->pluck('name'),
                    'score' => $item['result']['score'],
                    'breakdown' => $item['result']['breakdown'],
                    'distance' => $distance === null ? null : max(1, (int) ceil($distance / self::DISTANCE_STEP)) * self::DISTANCE_STEP,
                ];
            })
            ->values()
            ->all();
    }

    private function ensureOwner(Request $request, MatchRequest $matchRequest): void
    {
        abort_unless($matchRequest->user_id === $request->user()->id, 403);
    }
}
