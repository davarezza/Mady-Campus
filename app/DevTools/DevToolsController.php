<?php

namespace App\DevTools;

use App\Http\Controllers\Controller;
use App\Services\StudyClock;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/** Semua aksi hanya menyentuh sesi atau akun pengguna yang sedang login. */
class DevToolsController extends Controller
{
    public function time(Request $request, StudyClock $clock): RedirectResponse
    {
        $action = $request->validate([
            'action' => ['required', Rule::in(['hour', 'four_hours', 'jump_2300', 'next_day', 'real'])],
        ])['action'];

        if ($action === 'real') {
            $request->session()->forget(SimulatedStudyClock::SESSION_KEY);

            return back();
        }

        $now = $clock->now();

        $seconds = match ($action) {
            'hour' => 3600,
            'four_hours' => 4 * 3600,
            'next_day' => 24 * 3600,
            'jump_2300' => $now->setTime(23, 0)->getTimestamp() - $now->getTimestamp(),
        };

        $request->session()->put(
            SimulatedStudyClock::SESSION_KEY,
            (int) $request->session()->get(SimulatedStudyClock::SESSION_KEY, 0) + $seconds,
        );

        return back();
    }

    /** Menandai "hari ini" (menurut waktu simulasi) sebagai hari belajar. */
    public function checkin(Request $request, StudyClock $clock): RedirectResponse
    {
        $key = SimulatedStudyDays::sessionKey($request->user());

        $request->session()->put($key, array_values(array_unique([
            ...$request->session()->get($key, []),
            $clock->today(),
        ])));

        return back();
    }

    /** Membuka jeda 30 hari supaya ganti username bisa diuji berulang. Mengubah data akun sendiri. */
    public function unlockUsername(Request $request): RedirectResponse
    {
        $request->user()->forceFill(['username_changed_at' => null])->save();

        return back();
    }

    /** Hanya menghapus hari belajar tiruan; data di database tidak disentuh. */
    public function resetStreaks(Request $request): RedirectResponse
    {
        $request->session()->forget(SimulatedStudyDays::sessionKey($request->user()));

        return back();
    }
}
