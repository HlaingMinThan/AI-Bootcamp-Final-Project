<?php

namespace App\Http\Controllers;

use App\Actions\Payment\HandleStripeWebhookAction;
use App\Services\StripeService;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;

class WebhookController extends Controller
{
    public function handle(Request $request, StripeService $stripeService, HandleStripeWebhookAction $handleWebhook): Response
    {
        try {
            $event = $stripeService->constructWebhookEvent(
                $request->getContent(),
                $request->header('Stripe-Signature', ''),
            );
        } catch (\Exception $e) {
            Log::error('Stripe webhook signature verification failed', ['error' => $e->getMessage()]);

            return response('Invalid signature', 400);
        }

        $handleWebhook($event);

        return response('OK', 200);
    }
}
