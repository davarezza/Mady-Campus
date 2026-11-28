<?php

use App\Http\Controllers\Auth\AuthController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::middleware('guest')->controller(AuthController::class)->group(function () {
    Route::get('/login', 'showLogin')->name('login');
    Route::post('/login', 'login')->name('login.store');
    Route::get('/register', 'showRegister')->name('register');
    Route::post('/register', 'register')->name('register.store');
});

Route::middleware('auth')->group(function () {
    Route::get('/', fn () => Inertia::render('Welcome'))->name('home');
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
});
