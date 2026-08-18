<?php

namespace App\Services;

use App\Enums\TransactionType;
use App\Models\CreditTransaction;
use App\Models\Generation;
use App\Models\StripePayment;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class CreditService
{
    public function getBalance(User $user): int
    {
        return $user->credit_balance;
    }

    public function hasCredits(User $user, int $amount = 1): bool
    {
        return $user->credit_balance >= $amount;
    }

    public function add(User $user, int $amount, string $description, ?StripePayment $payment = null, TransactionType $type = TransactionType::Purchase, ?Generation $generation = null): CreditTransaction
    {
        return DB::transaction(function () use ($user, $amount, $description, $payment, $type, $generation) {
            $user = User::query()->lockForUpdate()->find($user->id);

            $balanceBefore = $user->credit_balance;
            $balanceAfter = $balanceBefore + $amount;

            $user->update(['credit_balance' => $balanceAfter]);

            return CreditTransaction::create([
                'user_id' => $user->id,
                'generation_id' => $generation?->id,
                'stripe_payment_id' => $payment?->id,
                'type' => $type,
                'amount' => $amount,
                'balance_before' => $balanceBefore,
                'balance_after' => $balanceAfter,
                'description' => $description,
                'created_at' => now(),
            ]);
        });
    }

    public function deduct(User $user, int $amount, string $description, ?Generation $generation = null): CreditTransaction
    {
        return DB::transaction(function () use ($user, $amount, $description, $generation) {
            $user = User::query()->lockForUpdate()->find($user->id);

            if ($user->credit_balance < $amount) {
                throw new \RuntimeException('Insufficient credits.');
            }

            $balanceBefore = $user->credit_balance;
            $balanceAfter = $balanceBefore - $amount;

            $user->update(['credit_balance' => $balanceAfter]);

            return CreditTransaction::create([
                'user_id' => $user->id,
                'generation_id' => $generation?->id,
                'type' => TransactionType::Consumption,
                'amount' => -$amount,
                'balance_before' => $balanceBefore,
                'balance_after' => $balanceAfter,
                'description' => $description,
                'created_at' => now(),
            ]);
        });
    }

    public function adjust(User $user, int $amount, string $description): CreditTransaction
    {
        return DB::transaction(function () use ($user, $amount, $description) {
            $user = User::query()->lockForUpdate()->find($user->id);

            $balanceBefore = $user->credit_balance;
            $balanceAfter = $balanceBefore + $amount;

            if ($balanceAfter < 0) {
                throw new \RuntimeException('Credit balance cannot go below zero.');
            }

            $user->update(['credit_balance' => $balanceAfter]);

            return CreditTransaction::create([
                'user_id' => $user->id,
                'type' => TransactionType::Adjustment,
                'amount' => $amount,
                'balance_before' => $balanceBefore,
                'balance_after' => $balanceAfter,
                'description' => $description,
                'created_at' => now(),
            ]);
        });
    }
}
