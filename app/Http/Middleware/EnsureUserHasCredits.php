<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasCredits
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user() || $request->user()->credit_balance < 1) {
            if ($request->expectsJson()) {
                return response()->json(['message' => 'Insufficient credits.'], 403);
            }

            return redirect()->route('billing.index')
                ->with('error', 'You need credits to perform this action. Please purchase a package.');
        }

        return $next($request);
    }
}
