<?php

namespace App\Http\Controllers;

use App\Actions\Tone\CreateToneAction;
use App\Actions\Tone\DeleteToneAction;
use App\Actions\Tone\UpdateToneAction;
use App\Http\Requests\StoreToneRequest;
use App\Http\Requests\UpdateToneRequest;
use App\Models\UserTone;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ToneController extends Controller
{
    public function index(Request $request): Response
    {
        $tones = $request->user()
            ->tones()
            ->latest()
            ->paginate(10);

        return Inertia::render('tones/index', [
            'tones' => $tones,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('tones/create');
    }

    public function store(StoreToneRequest $request, CreateToneAction $action)
    {
        $action($request->user(), $request->validated());

        return redirect()->route('tones.index')->with('success', 'Tone created successfully.');
    }

    public function edit(UserTone $tone): Response
    {
        $this->authorize('update', $tone);

        return Inertia::render('tones/edit', [
            'tone' => $tone,
        ]);
    }

    public function update(UpdateToneRequest $request, UserTone $tone, UpdateToneAction $action)
    {
        $this->authorize('update', $tone);

        $action($tone, $request->validated());

        return redirect()->route('tones.index')->with('success', 'Tone updated successfully.');
    }

    public function destroy(UserTone $tone, DeleteToneAction $action)
    {
        $this->authorize('delete', $tone);

        $action($tone);

        return redirect()->route('tones.index')->with('success', 'Tone deleted successfully.');
    }
}
