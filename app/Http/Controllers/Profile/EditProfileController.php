<?php

namespace App\Http\Controllers\Profile;

use App\Actions\Profile\UpdateProfile;
use App\Http\Controllers\Controller;
use App\Http\Requests\Profile\SetupProfileRequest;
use App\Http\Requests\Profile\UpdateProfileRequest;
use App\Models\Avatar;
use App\Models\Course;
use App\Models\LearningStyle;
use App\Models\Major;
use App\Models\Skill;
use App\Models\User;
use App\Services\UsernamePolicy;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class EditProfileController extends Controller
{
    public function edit(Request $request): Response
    {
        $user = $request->user()->load('courses', 'skills', 'learningStyles');

        return Inertia::render('Profile/Edit', [
            'profile' => [
                'name' => $user->name,
                'username' => $user->username,
                'avatar_id' => $user->avatar_id,
                'major_id' => $user->major_id,
                'semester' => $user->semester,
                'mbti' => $user->mbti,
                'learning_style_ids' => $user->learningStyles->modelKeys(),
                'skill_ids' => $user->skills->modelKeys(),
                'course_ids' => $user->courses->modelKeys(),
            ],
            'usernameLockedUntil' => UsernamePolicy::lockedUntil($user->username_changed_at)?->format(DATE_ATOM),
            'avatars' => Avatar::orderBy('id')->get(['id', 'name', 'image_path']),
            'majors' => Major::orderBy('name')->get(['id', 'name']),
            'courses' => $this->options(Course::query(), $user->courses->modelKeys(), 'name'),
            'skills' => $this->options(Skill::query(), $user->skills->modelKeys(), 'id'),
            'learningStyles' => LearningStyle::orderBy('id')->get(['id', 'name']),
            'mbtiTypes' => SetupProfileRequest::MBTI_TYPES,
        ]);
    }

    public function update(UpdateProfileRequest $request, UpdateProfile $updateProfile): RedirectResponse
    {
        $updateProfile->handle($request->user(), $request->validated());

        return redirect()->route('profile')->with('profile_saved', true);
    }

    public function checkUsername(Request $request): JsonResponse
    {
        $username = Str::lower((string) $request->query('username'));

        $isValid = preg_match('/^[a-z0-9._]{3,30}$/', $username) === 1;
        $isTaken = $isValid && User::where('username', $username)->whereKeyNot($request->user()->id)->exists();

        return response()->json(['available' => $isValid && ! $isTaken]);
    }

    /** Data resmi ditambah tambahan yang sudah dimiliki pengguna. */
    private function options(Builder $query, array $ownedIds, string $orderBy): Collection
    {
        return $query
            ->where(fn (Builder $allowed) => $allowed->whereNull('created_by')->orWhereIn('id', $ownedIds))
            ->orderBy($orderBy)
            ->get(['id', 'name']);
    }
}
