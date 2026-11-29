<?php

namespace App\Http\Controllers\Profile;

use App\Actions\Profile\UpdateSetting;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SettingsController extends Controller
{
    public function __invoke(Request $request, UpdateSetting $updateSetting): RedirectResponse
    {
        $data = $request->validate([
            'key' => ['required', Rule::in(UpdateSetting::KEYS)],
            'value' => ['required', 'boolean'],
        ]);

        // selalu milik pengguna yang login; id tidak pernah diambil dari request
        $updateSetting->handle($request->user(), $data['key'], (bool) $data['value']);

        return back();
    }
}
