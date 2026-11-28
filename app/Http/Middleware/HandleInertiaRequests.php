<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => fn () => ($user = $request->user()) ? [
                    'name' => $user->name,
                    'username' => $user->username,
                    'avatar' => $user->avatar?->image_path,
                ] : null,
            ],
        ];
    }
}
