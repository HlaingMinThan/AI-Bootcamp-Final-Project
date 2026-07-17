<?php

namespace App\Actions\Credit;

use App\Models\CreditTransaction;
use App\Models\Generation;
use App\Models\User;
use App\Services\CreditService;

class DeductCreditAction
{
    public function __construct(protected CreditService $creditService) {}

    public function __invoke(User $user, int $amount, string $description, ?Generation $generation = null): CreditTransaction
    {
        return $this->creditService->deduct($user, $amount, $description, $generation);
    }
}
