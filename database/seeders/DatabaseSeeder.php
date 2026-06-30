<?php

namespace Database\Seeders;

use App\Models\CreditPackage;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        User::factory()->create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'is_admin' => true,
            'credit_balance' => 100,
        ]);

        User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
            'credit_balance' => 10,
        ]);

        CreditPackage::create([
            'key' => 'starter',
            'name' => 'Starter',
            'credits' => 10,
            'price_cents' => 500,
            'currency' => 'usd',
            'is_active' => true,
            'display_order' => 1,
        ]);

        CreditPackage::create([
            'key' => 'pro',
            'name' => 'Pro',
            'credits' => 50,
            'price_cents' => 2000,
            'currency' => 'usd',
            'is_active' => true,
            'display_order' => 2,
        ]);

        CreditPackage::create([
            'key' => 'agency',
            'name' => 'Agency',
            'credits' => 200,
            'price_cents' => 7500,
            'currency' => 'usd',
            'is_active' => true,
            'display_order' => 3,
        ]);
    }
}
