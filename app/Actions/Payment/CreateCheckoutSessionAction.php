<?php

namespace App\Actions\Payment;

use App\Models\StripePayment;
use App\Models\User;
use App\Services\StripeService;

class CreateCheckoutSessionAction
{
    public function __construct(protected StripeService $stripeService) {}

    public function __invoke(User $user, array $package): string
    {
        $session = $this->stripeService->createCheckoutSession([
            'payment_method_types' => ['card'],
            'line_items' => [[
                'price_data' => [
                    'currency' => $package['currency'],
                    'product_data' => [
                        'name' => $package['name'],
                        'description' => "{$package['credits']} credits for AI content generation",
                    ],
                    'unit_amount' => $package['price_cents'],
                ],
                'quantity' => 1,
            ]],
            'mode' => 'payment',
            'success_url' => route('billing.success').'?session_id={CHECKOUT_SESSION_ID}',
            'cancel_url' => route('billing.cancel'),
            'metadata' => [
                'user_id' => $user->id,
                'package_key' => $package['key'],
                'credits' => $package['credits'],
            ],
        ]);

        StripePayment::create([
            'user_id' => $user->id,
            'stripe_session_id' => $session->id,
            'package_key' => $package['key'],
            'credits_purchased' => $package['credits'],
            'amount_paid' => $package['price_cents'],
            'currency' => $package['currency'],
            'status' => 'pending',
        ]);

        return $session->url;
    }
}
