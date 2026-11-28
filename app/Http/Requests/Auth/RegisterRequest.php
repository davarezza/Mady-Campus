<?php

namespace App\Http\Requests\Auth;

use App\Models\Campus;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;

class RegisterRequest extends FormRequest
{
    // Menangkap domain utama kampus: student.um.ac.id menjadi um.ac.id
    private const CAMPUS_DOMAIN_PATTERN = '/@(?:[a-z0-9-]+\.)*([a-z0-9-]+\.ac\.id)$/';

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge(['email' => Str::lower(trim((string) $this->input('email')))]);
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'email' => ['bail', 'required', 'string', 'email', 'max:255', 'unique:users,email', $this->campusEmail()],
            'password' => ['required', 'string', Password::min(8)],
        ];
    }

    public function userData(): array
    {
        return [
            ...$this->safe()->only(['name', 'email', 'password']),
            'campus_id' => $this->resolveCampus()->id,
        ];
    }

    private function campusEmail(): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail): void {
            if (! preg_match(self::CAMPUS_DOMAIN_PATTERN, $value)) {
                $fail('Gunakan email kampus yang berakhiran .ac.id.');
            }
        };
    }

    private function resolveCampus(): Campus
    {
        $domain = Str::match(self::CAMPUS_DOMAIN_PATTERN, $this->validated('email'));

        return Campus::firstOrCreate(
            ['email_domain' => $domain],
            ['name' => Str::upper(Str::before($domain, '.'))],
        );
    }
}
