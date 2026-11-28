<?php

use App\Http\Controllers\Auth\AuthController;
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

    // Semua fitur utama diletakkan di grup ini: wajib sudah melengkapi profil
    Route::middleware(EnsureProfileCompleted::class)->group(function () {
        Route::get('/', fn () => Inertia::render('Welcome'))->name('home');
    });
});
