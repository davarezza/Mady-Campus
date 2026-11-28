<?php

namespace App\Http\Controllers;

use App\Models\MatchRequest;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(Request $request): Response
    {
        MatchRequest::purgeStale();

        return Inertia::render('Home', [
            'activeRequestId' => MatchRequest::where('user_id', $request->user()->id)->active()->value('id'),
        ]);
    }
}
