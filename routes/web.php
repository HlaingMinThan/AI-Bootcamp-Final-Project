<?php

use App\Http\Controllers\BillingController;
use App\Http\Controllers\GenerationController;
use App\Http\Controllers\GenerationStreamController;
use App\Http\Controllers\HistoryController;
use App\Http\Controllers\ToneController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\WebhookController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');

    Route::resource('tones', ToneController::class)->except(['show']);

    Route::get('generate', [GenerationController::class, 'create'])->name('generate.create');
    Route::post('generate', [GenerationController::class, 'store'])->middleware('credits')->name('generate.store');
    Route::get('generate/{generation}/stream', [GenerationStreamController::class, 'stream'])
        ->withoutMiddleware(['verified'])
        ->name('generate.stream');

    Route::get('history/{generation}', [HistoryController::class, 'show'])->name('history.show');

    Route::get('billing', [BillingController::class, 'index'])->name('billing.index');
    Route::post('billing/checkout', [BillingController::class, 'checkout'])->name('billing.checkout');
    Route::get('billing/success', [BillingController::class, 'success'])->name('billing.success');
    Route::get('billing/cancel', [BillingController::class, 'cancel'])->name('billing.cancel');
    Route::get('billing/transactions', [TransactionController::class, 'index'])->name('billing.transactions');
});

Route::post('webhooks/stripe', [WebhookController::class, 'handle'])->name('webhooks.stripe');

Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::inertia('/users', 'admin/users')->name('users.index');
});

require __DIR__.'/settings.php';
