<?php

namespace App\Actions\Credit;

use App\Models\CreditTransaction;
use App\Models\User;
use App\Services\CreditService;

class AdjustCreditAction
{
    public function __construct(
        private CreditService $creditService,
    ) {}

    public function __invoke(User $user, int $amount, string $reason): CreditTransaction
    {
        return $this->creditService->adjust($user, $amount, $reason);
    }
}
