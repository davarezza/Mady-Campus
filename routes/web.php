<?php

use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\MatchController;
use App\Http\Controllers\NearbyController;
use App\Http\Controllers\Profile\EditProfileController;
use App\Http\Controllers\Profile\FeedbackController;
use App\Http\Controllers\Profile\ProfileViewController;
use App\Http\Controllers\Profile\SettingsController;
use App\Http\Controllers\ProfileController;
use App\Http\Middleware\EnsureProfileCompleted;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::middleware('guest')->controller(AuthController::class)->group(function () {
    Route::get('/login', 'showLogin')->name('login');
    Route::post('/login', 'login')->name('login.store');
    Route::get('/register', 'showRegister')->name('register');
    Route::post('/register', 'register')->name('register.store');
});

Route::middleware('auth')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

    Route::controller(ProfileController::class)->group(function () {
        Route::get('/onboarding', 'setup')->name('onboarding');
        Route::post('/onboarding', 'store')->name('onboarding.store');
    });

    Route::middleware(EnsureProfileCompleted::class)->group(function () {
        Route::get('/', HomeController::class)->name('home');
        Route::post('/nearby', NearbyController::class)->middleware('throttle:30,1')->name('nearby');

        Route::controller(MatchController::class)->prefix('match')->name('match.')->group(function () {
            Route::get('/setup', 'create')->name('create');
            Route::post('/', 'store')->middleware('throttle:10,1')->name('store');
            Route::get('/{matchRequest}', 'show')->whereNumber('matchRequest')->name('show');
            Route::post('/{matchRequest}/swipes', 'swipe')->middleware('throttle:60,1')->name('swipe');
            Route::patch('/{matchRequest}/location', 'updateLocation')->middleware('throttle:20,1')->name('location');
            Route::delete('/{matchRequest}', 'destroy')->name('destroy');
        });

        Route::get('/profile', ProfileViewController::class)->name('profile');
        Route::controller(EditProfileController::class)->group(function () {
            Route::get('/profile/edit', 'edit')->name('profile.edit');
            Route::put('/profile', 'update')->middleware('throttle:10,1')->name('profile.update');
            Route::get('/profile/username-check', 'checkUsername')->middleware('throttle:30,1')->name('profile.username');
        });
        Route::patch('/profile/settings', SettingsController::class)->middleware('throttle:30,1')->name('profile.settings');
        Route::post('/feedback', FeedbackController::class)->middleware('throttle:5,1')->name('feedback.store');

        foreach (['search', 'chat', 'news'] as $page) {
            Route::get("/{$page}", fn () => Inertia::render('ComingSoon', ['page' => $page]))->name($page);
        }
    });
});
