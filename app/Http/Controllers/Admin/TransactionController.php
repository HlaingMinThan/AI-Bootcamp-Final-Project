<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CreditTransaction;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TransactionController extends Controller
{
    public function index(Request $request): Response
    {
        $query = CreditTransaction::with('user:id,name,email');

        if ($type = $request->input('type')) {
            $query->where('type', $type);
        }

        $transactions = $query->latest('created_at')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('admin/transactions/index', [
            'transactions' => $transactions,
            'filters' => [
                'type' => $type ?? '',
            ],
        ]);
    }
}
