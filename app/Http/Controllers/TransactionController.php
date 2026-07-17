<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TransactionController extends Controller
{
    public function index(Request $request): Response
    {
        $transactions = $request->user()
            ->creditTransactions()
            ->latest('created_at')
            ->paginate(15);

        return Inertia::render('billing/transactions', [
            'transactions' => $transactions,
            'creditBalance' => $request->user()->credit_balance,
        ]);
    }
}
