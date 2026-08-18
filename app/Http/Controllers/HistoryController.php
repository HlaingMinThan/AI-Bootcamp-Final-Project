<?php

namespace App\Http\Controllers;

use App\Models\Generation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HistoryController extends Controller
{
    public function index(Request $request): Response
    {
        $generations = $request->user()
            ->generations()
            ->with('tone:id,name')
            ->latest()
            ->paginate(12);

        return Inertia::render('history/index', [
            'generations' => $generations,
        ]);
    }

    public function show(Request $request, Generation $generation): Response
    {
        $this->authorize('view', $generation);

        return Inertia::render('history/show', [
            'generation' => $generation->load('tone:id,name'),
            'autostream' => session('autostream', false),
        ]);
    }

    public function update(Request $request, Generation $generation): RedirectResponse
    {
        $this->authorize('update', $generation);

        $validated = $request->validate([
            'edited_content' => 'required|string|max:65000',
        ]);

        $generation->update([
            'edited_content' => $validated['edited_content'],
        ]);

        return back()->with('success', 'Content updated successfully.');
    }

    public function destroy(Request $request, Generation $generation): RedirectResponse
    {
        $this->authorize('delete', $generation);

        $generation->delete();

        return redirect()->route('history.index')->with('success', 'Generation deleted successfully.');
    }
}
