<?php

use App\Http\Controllers\Admin;
use App\Http\Controllers\Site\BookingController;
use App\Http\Controllers\Site\SiteController;
use Illuminate\Support\Facades\Route;

// Public website (English + Arabic)
Route::get('/', fn () => redirect('/en'))->name('home');
Route::post('/contact-request', [SiteController::class, 'contact'])->middleware('throttle:6,1')->name('contact.store');
Route::get('/booking/availability', [BookingController::class, 'availability'])->middleware('throttle:30,1')->name('booking.availability');
Route::post('/booking', [BookingController::class, 'store'])->middleware('throttle:6,1')->name('booking.store');

// CMS dashboard
Route::middleware(['auth'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', Admin\DashboardController::class)->name('dashboard');
    Route::resource('pages', Admin\PageController::class)->except('show');
    Route::get('menus', [Admin\MenuController::class, 'index'])->name('menus.index');
    Route::put('menus/{key}', [Admin\MenuController::class, 'update'])->name('menus.update');
    Route::get('settings/{group?}', [Admin\SettingController::class, 'edit'])->name('settings.edit');
    Route::put('settings/{group}', [Admin\SettingController::class, 'update'])->name('settings.update');
    Route::get('booking', [Admin\BookingController::class, 'edit'])->name('booking.edit');
    Route::post('booking', [Admin\BookingController::class, 'connect'])->middleware('throttle:10,1')->name('booking.connect');
    Route::put('booking', [Admin\BookingController::class, 'doctor'])->name('booking.doctor');
    Route::delete('booking', [Admin\BookingController::class, 'disconnect'])->name('booking.disconnect');
    Route::get('media', [Admin\MediaController::class, 'index'])->name('media.index');
    Route::get('media/list', [Admin\MediaController::class, 'list'])->name('media.list');
    Route::post('media', [Admin\MediaController::class, 'store'])->name('media.store');
    Route::delete('media/{media}', [Admin\MediaController::class, 'destroy'])->name('media.destroy');
    Route::get('messages', [Admin\MessageController::class, 'index'])->name('messages.index');
    Route::patch('messages/{message}', [Admin\MessageController::class, 'update'])->name('messages.update');
    Route::delete('messages/{message}', [Admin\MessageController::class, 'destroy'])->name('messages.destroy');
    Route::get('c/{collection}', [Admin\CollectionController::class, 'index'])->name('collections.index');
    Route::post('c/{collection}', [Admin\CollectionController::class, 'store'])->name('collections.store');
    Route::put('c/{collection}/{id}', [Admin\CollectionController::class, 'update'])->name('collections.update');
    Route::delete('c/{collection}/{id}', [Admin\CollectionController::class, 'destroy'])->name('collections.destroy');
});
Route::middleware(['auth'])->get('dashboard', fn () => redirect('/admin'))->name('dashboard');

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';

// Catch-all for localized site routes (keep last)
Route::get('/{locale}/{path?}', [SiteController::class, 'show'])
    ->where(['locale' => 'en|ar', 'path' => '.*'])
    ->name('site');
