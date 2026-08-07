<?php

namespace App\Http\Controllers;

use App\Models\Generation;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HistoryController extends Controller
{
    public function show(Request $request, Generation $generation): Response
    {
        $this->authorize('view', $generation);

        return Inertia::render('history/show', [
            'generation' => $generation->load('tone:id,name'),
            'autostream' => session('autostream', false),
        ]);
    }
}
