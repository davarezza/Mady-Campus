<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureProfileCompleted
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user()->profile_completed_at) {
            return redirect()->route('onboarding');
        }

        return $next($request);
    }
}
