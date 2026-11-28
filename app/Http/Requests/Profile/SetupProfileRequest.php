<?php

namespace App\Http\Requests\Profile;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Exists;

class SetupProfileRequest extends FormRequest
{
    public const MBTI_TYPES = [
        'INTJ', 'INTP', 'ENTJ', 'ENTP', 'INFJ', 'INFP', 'ENFJ', 'ENFP',
        'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ', 'ISTP', 'ISFP', 'ESTP', 'ESFP',
    ];

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'username' => Str::lower(ltrim(trim((string) $this->input('username')), '@')),
            'name' => Str::squish((string) $this->input('name')),
            'mbti' => $this->input('mbti') ?: null,
            'custom_skills' => $this->cleanNames('custom_skills'),
            'custom_courses' => $this->cleanNames('custom_courses'),
        ]);
    }

    public function rules(): array
    {
        return [
            'username' => ['required', 'string', 'min:3', 'max:30', 'regex:/^[a-z0-9._]+$/', Rule::unique('users')->ignore($this->user())],
            'name' => ['required', 'string', 'max:100'],
            'avatar_id' => ['required', 'integer', 'exists:avatars,id'],
            'major_id' => ['required', 'integer', 'exists:majors,id'],
            'semester' => ['required', 'integer', 'between:1,8'], // 8 berarti 8 ke atas
            'mbti' => ['nullable', Rule::in(self::MBTI_TYPES)],
            'learning_style_ids' => ['required', 'array', 'min:1'],
            'learning_style_ids.*' => ['integer', 'distinct', 'exists:learning_styles,id'],
            'skill_ids' => ['array', 'required_without:custom_skills'],
            'skill_ids.*' => ['integer', 'distinct', $this->officialIn('skills')],
            'custom_skills' => ['array', 'max:10'],
            'custom_skills.*' => ['string', 'max:60'],
            'course_ids' => ['array', 'required_without:custom_courses'],
            'course_ids.*' => ['integer', 'distinct', $this->officialIn('courses')],
            'custom_courses' => ['array', 'max:10'],
            'custom_courses.*' => ['string', 'max:60'],
        ];
    }

    public function messages(): array
    {
        return [
            'username.regex' => 'Username hanya boleh huruf kecil, angka, titik, dan garis bawah.',
            'username.unique' => 'Username sudah dipakai.',
            'major_id.required' => 'Pilih jurusan dari daftar.',
            'semester.required' => 'Pilih semester.',
            'learning_style_ids.required' => 'Pilih minimal satu tipe belajar.',
            'skill_ids.required_without' => 'Pilih atau tambahkan minimal satu skill.',
            'course_ids.required_without' => 'Pilih atau tambahkan minimal satu mata kuliah.',
        ];
    }

    private function officialIn(string $table): Exists
    {
        return Rule::exists($table, 'id')->whereNull('created_by');
    }

    private function cleanNames(string $key): array
    {
        return collect((array) $this->input($key))
            ->filter(fn ($name) => is_string($name))
            ->map(fn (string $name) => Str::squish($name))
            ->filter()
            ->unique(fn (string $name) => Str::lower($name))
            ->values()
            ->all();
    }
}
