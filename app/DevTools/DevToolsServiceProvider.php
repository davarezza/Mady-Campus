<?php

namespace App\DevTools;

use App\Services\StudyClock;
use App\Services\StudyDays;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;
use Inertia\Inertia;

/**
 * MODE DEVELOPER. Tidak melakukan apa pun kalau MADY_DEV_TOOLS mati atau APP_ENV=production.
 * Untuk menghapus permanen: hapus folder ini, config/devtools.php, dan resources/js/dev.
 */
class DevToolsServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        if ($this->enabled()) {
            $this->app->bind(StudyClock::class, SimulatedStudyClock::class);
            $this->app->bind(StudyDays::class, SimulatedStudyDays::class);
        }
    }

    public function boot(): void
    {
        if (! $this->enabled()) {
            return;
        }

        Route::middleware(['web', 'auth'])->prefix('dev')->name('dev.')->group(__DIR__.'/routes.php');

        Inertia::share('devTools', fn () => auth()->check()
            ? ['now' => app(StudyClock::class)->now()->format('Y-m-d H:i')]
            : null);
    }

    private function enabled(): bool
    {
        return config('devtools.enabled') === true && ! $this->app->isProduction();
    }
}
