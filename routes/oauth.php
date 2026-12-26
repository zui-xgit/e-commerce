<?php

use App\Http\Controllers\OauthController;
use Illuminate\Support\Facades\Route;
use Laravel\Socialite\Socialite;


Route::middleware('guest')->group(function () {
    Route::get('/auth/google/redirect', function () {
        /** @var \Laravel\Socialite\Two\GoogleProvider $driver */
        $driver = Socialite::driver('google');
        return $driver->with(['prompt' => 'select_account'])->redirect();
    })->name('oauth.google');
    
    Route::get('/auth/google/callback', [OauthController::class, 'googleCallback']);
}); 