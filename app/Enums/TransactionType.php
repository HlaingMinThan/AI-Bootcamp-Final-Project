<?php

namespace App\Enums;

enum TransactionType: string
{
    case Purchase = 'purchase';
    case Consumption = 'consumption';
    case Adjustment = 'adjustment';
    case Refund = 'refund';
}
