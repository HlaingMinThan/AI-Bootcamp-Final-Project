<?php

namespace App\Actions\Payment;

use App\Actions\Credit\AddCreditAction;
use App\Models\StripePayment;
use App\Models\User;
use Illuminate\Support\Facades\Log;
use Stripe\Event;

class HandleStripeWebhookAction
{
    public function __construct(protected AddCreditAction $addCreditAction) {}

    public function __invoke(Event $event): void
    {
        if ($event->type !== 'checkout.session.completed') {
            return;
        }

        $session = $event->data->object;
        $sessionId = $session->id;

        $payment = StripePayment::where('stripe_session_id', $sessionId)->first();

        if (! $payment) {
            Log::warning('Stripe webhook: unknown session', ['session_id' => $sessionId]);

            return;
        }

        // Idempotency check
        if ($payment->status === 'completed') {
            return;
        }

        $payment->update([
            'status' => 'completed',
            'stripe_payment_intent' => $session->payment_intent ?? null,
            'stripe_payload' => $event->toArray(),
        ]);

        $user = User::findOrFail($payment->user_id);

        ($this->addCreditAction)(
            $user,
            $payment->credits_purchased,
            "Purchased {$payment->credits_purchased} credits ({$payment->package_key} package)",
            $payment,
        );

        Log::info('Credits added via Stripe webhook', [
            'user_id' => $user->id,
            'credits' => $payment->credits_purchased,
            'session_id' => $sessionId,
        ]);
    }
}
