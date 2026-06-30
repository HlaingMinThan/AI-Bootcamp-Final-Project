<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CreditPackage extends Model
{
    protected $fillable = [
        'key',
        'name',
        'credits',
        'price_cents',
        'currency',
        'is_active',
        'display_order',
    ];

    protected function casts(): array
    {
        return [
            'credits' => 'integer',
            'price_cents' => 'integer',
            'is_active' => 'boolean',
            'display_order' => 'integer',
        ];
    }
}
