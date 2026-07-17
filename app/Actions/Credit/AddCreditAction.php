<?php

namespace App\Actions\Credit;

use App\Enums\TransactionType;
use App\Models\CreditTransaction;
use App\Models\StripePayment;
use App\Models\User;
use App\Services\CreditService;

class AddCreditAction
{
    public function __construct(protected CreditService $creditService) {}

    public function __invoke(User $user, int $amount, string $description, ?StripePayment $payment = null, TransactionType $type = TransactionType::Purchase): CreditTransaction
    {
        return $this->creditService->add($user, $amount, $description, $payment, $type);
    }
}
