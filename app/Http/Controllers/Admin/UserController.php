<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Credit\AdjustCreditAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\AdjustCreditRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $query = User::query();

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $users = $query->withCount('generations')
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/users/index', [
            'users' => $users,
            'filters' => [
                'search' => $search ?? '',
            ],
        ]);
    }

    public function show(User $user): Response
    {
        $user->loadCount('generations');

        $recentGenerations = $user->generations()
            ->with('tone:id,name')
            ->latest()
            ->limit(10)
            ->get();

        $recentTransactions = $user->creditTransactions()
            ->latest('created_at')
            ->limit(10)
            ->get();

        return Inertia::render('admin/users/show', [
            'user' => $user,
            'recentGenerations' => $recentGenerations,
            'recentTransactions' => $recentTransactions,
        ]);
    }

    public function adjustCredits(AdjustCreditRequest $request, User $user, AdjustCreditAction $action): RedirectResponse
    {
        $action(
            $user,
            $request->integer('amount'),
            $request->string('reason')->toString(),
        );

        return back()->with('success', 'Credits adjusted successfully.');
    }
}
