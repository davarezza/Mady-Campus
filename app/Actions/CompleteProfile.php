<?php

namespace App\Actions;

use App\Actions\Concerns\MergesCustomTags;
use App\Models\Course;
use App\Models\Skill;
use App\Models\User;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

class CompleteProfile
{
    use MergesCustomTags;

    public function handle(User $user, array $data): void
    {
        DB::transaction(function () use ($user, $data) {
            $user->forceFill([
                ...Arr::only($data, ['username', 'name', 'avatar_id', 'major_id', 'semester', 'mbti']),
                'username_changed_at' => now(),
                'profile_completed_at' => now(),
            ])->save();

            $user->learningStyles()->sync($data['learning_style_ids']);
            $user->skills()->sync($this->mergeCustom(Skill::class, $user, $data['skill_ids'] ?? [], $data['custom_skills'] ?? []));
            $user->courses()->sync($this->mergeCustom(Course::class, $user, $data['course_ids'] ?? [], $data['custom_courses'] ?? []));
        });
    }
}
