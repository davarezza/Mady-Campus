<?php

namespace App\Http\Requests\Matching;

use App\Services\Matching\MatchRules;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Throwable;

class StartMatchingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $role = (string) $this->input('role');
        $isCompetition = MatchRules::topicType($role) === 'competition';
        $courseId = $isCompetition ? null : $this->input('course_id');

        $this->merge([
            'course_id' => $courseId,
            'topic' => Str::squish((string) $this->input('topic')),
            'topic_type' => MatchRules::topicType($role),
        ]);
    }

    public function rules(): array
    {
        $role = (string) $this->input('role');
        $usesDistance = in_array('distance', (array) $this->input('use'), true);

        return [
            'mode' => ['required', Rule::in(['duo', 'squad'])],
            'campus_scope' => ['required', Rule::in(MatchRules::CAMPUS_SCOPES)],
            'role' => ['required', Rule::in(array_keys(MatchRules::PARTNER_ROLES))],
            'topic_type' => ['required'],
            'course_id' => [Rule::requiredIf($this->input('topic_type') === 'course'), 'nullable', 'integer', 'exists:courses,id'],
            'topic' => ['required', 'string', 'max:100'],
            'starts_at' => ['bail', 'required', 'date', $this->sessionNotOver()],
            'duration_minutes' => ['required', 'integer', 'between:30,480'],
            'radius_m' => ['required', Rule::in(MatchRules::RADIUS_OPTIONS)],
            'squad_size' => ['required_if:mode,squad', 'nullable', 'integer', 'between:3,10'],
            'use' => ['required', 'array', 'min:1'],
            'use.*' => ['distinct', Rule::in(array_keys(MatchRules::weights($role)))],
            'learning_style_ids' => [Rule::requiredIf($this->uses('learning_style')), 'array'],
            'learning_style_ids.*' => ['integer', 'exists:learning_styles,id'],
            'skill_ids' => [Rule::requiredIf($this->uses('skills')), 'array', 'max:10'],
            'skill_ids.*' => ['integer', 'exists:skills,id'],
            'latitude' => [Rule::requiredIf($usesDistance), 'nullable', 'numeric', 'between:-90,90'],
            'longitude' => [Rule::requiredIf($usesDistance), 'nullable', 'numeric', 'between:-180,180'],
        ];
    }

    public function messages(): array
    {
        return [
            'course_id.required' => 'Pilih mata kuliah dari daftar.',
            'topic.required' => 'Isi topik atau bidang lomba.',
            'use.required' => 'Aktifkan minimal satu filter.',
            'learning_style_ids.required' => 'Pilih tipe belajar yang dicari, atau matikan filternya.',
            'skill_ids.required' => 'Pilih skill yang dibutuhkan, atau matikan filternya.',
            'latitude.required' => 'Izinkan akses lokasi, atau matikan filter jarak.',
        ];
    }

    private function uses(string $filter): bool
    {
        return in_array($filter, (array) $this->input('use'), true);
    }

    private function sessionNotOver(): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail): void {
            try {
                $endsAt = Carbon::parse($value)->addMinutes((int) $this->input('duration_minutes'));
            } catch (Throwable) {
                return;
            }

            if ($endsAt->isPast()) {
                $fail('Waktu sesi sudah lewat.');
            }
        };
    }
}
