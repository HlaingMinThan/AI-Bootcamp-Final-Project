<?php

namespace App\Http\Controllers;

use App\Actions\Content\GenerateContentAction;
use App\Enums\ContentType;
use App\Enums\OutputLanguage;
use App\Http\Requests\GenerateContentRequest;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GenerationController extends Controller
{
    public function create(Request $request): Response
    {
        $tones = $request->user()->tones()->select('id', 'name', 'description')->get();

        return Inertia::render('generate/index', [
            'tones' => $tones,
            'contentTypes' => collect(ContentType::cases())->map(fn ($type) => [
                'value' => $type->value,
                'label' => $type->label(),
            ]),
            'languages' => collect(OutputLanguage::cases())->map(fn ($lang) => [
                'value' => $lang->value,
                'label' => $lang->label(),
            ]),
            'creditBalance' => $request->user()->credit_balance,
        ]);
    }

    public function store(GenerateContentRequest $request, GenerateContentAction $generateContent)
    {
        $generation = $generateContent(
            $request->user(),
            ContentType::from($request->content_type),
            OutputLanguage::from($request->output_language),
            $request->user_prompt,
            $request->tone_id,
        );

        return redirect()->route('history.show', $generation)
            ->with('autostream', true);
    }
}
