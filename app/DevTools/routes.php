<?php

use App\DevTools\DevToolsController;
use Illuminate\Support\Facades\Route;

Route::controller(DevToolsController::class)->group(function () {
    Route::post('/time', 'time')->name('time');
    Route::post('/checkin', 'checkin')->name('checkin');
    Route::delete('/username-lock', 'unlockUsername')->name('username.unlock');
    Route::delete('/streaks', 'resetStreaks')->name('streaks.reset');
});
