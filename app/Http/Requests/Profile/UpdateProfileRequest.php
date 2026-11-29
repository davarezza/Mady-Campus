<?php

namespace App\Http\Requests\Profile;

use App\Models\Course;
use App\Models\Skill;
use App\Services\StudyClock;
use App\Services\UsernamePolicy;
use Closure;
use DateTimeZone;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Validation\Rule;

class UpdateProfileRequest extends SetupProfileRequest
{
    public function rules(): array
    {
        $rules = parent::rules();
        $rules['username'][] = $this->usernameCooldown();
        $rules['skill_ids.*'] = ['integer', 'distinct', Rule::in($this->selectableIds(Skill::query(), 'skill_ids'))];
        $rules['course_ids.*'] = ['integer', 'distinct', Rule::in($this->selectableIds(Course::query(), 'course_ids'))];

        return $rules;
    }

    private function selectableIds(Builder $query, string $field): array
    {
        $user = $this->user();
        $table = $query->getModel()->getTable();

        return $query
            ->whereIn("{$table}.id", array_filter((array) $this->input($field), 'is_numeric'))
            ->where(fn (Builder $allowed) => $allowed
                ->whereNull('created_by')
                ->orWhere('created_by', $user->id)
                ->orWhereHas('users', fn (Builder $owner) => $owner->where('users.id', $user->id)))
            ->pluck("{$table}.id")
            ->all();
    }

    private function usernameCooldown(): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail): void {
            if ($value === $this->user()->username) {
                return;
            }

            $until = UsernamePolicy::lockedUntil($this->user()->username_changed_at);

            if ($until) {
                $date = $until->setTimezone(new DateTimeZone(StudyClock::TIMEZONE))->format('d/m/Y H:i');
                $fail("Username baru bisa diganti lagi pada {$date} WIB.");
            }
        };
    }
}
