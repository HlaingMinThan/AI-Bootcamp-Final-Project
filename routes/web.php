<?php

use App\Http\Controllers\BillingController;
use App\Http\Controllers\ToneController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\WebhookController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');

    Route::resource('tones', ToneController::class)->except(['show']);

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
