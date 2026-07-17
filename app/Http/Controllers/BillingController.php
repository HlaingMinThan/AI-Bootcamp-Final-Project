<?php

namespace App\Http\Controllers;

use App\Actions\Payment\CreateCheckoutSessionAction;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BillingController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('billing/index', [
            'packages' => array_values(config('packages')),
            'creditBalance' => $request->user()->credit_balance,
        ]);
    }

    public function checkout(Request $request, CreateCheckoutSessionAction $createCheckout)
    {
        $request->validate([
            'package' => 'required|string|in:'.implode(',', array_keys(config('packages'))),
        ]);

        $package = config("packages.{$request->package}");
        $url = $createCheckout($request->user(), $package);

        return Inertia::location($url);
    }

    public function success(Request $request): Response
    {
        return Inertia::render('billing/success', [
            'creditBalance' => $request->user()->fresh()->credit_balance,
        ]);
    }

    public function cancel(): Response
    {
        return Inertia::render('billing/cancel');
    }
}
