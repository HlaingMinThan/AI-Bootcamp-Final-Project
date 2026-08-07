<?php

namespace App\Actions\Content;

use App\Enums\ContentType;
use App\Enums\OutputLanguage;
use App\Models\Generation;
use App\Models\User;
use App\Models\UserTone;
use App\Services\CreditService;
use App\Services\PromptBuilderService;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class GenerateContentAction
{
    public function __construct(
        protected CreditService $creditService,
        protected PromptBuilderService $promptBuilder,
    ) {}

    public function __invoke(
        User $user,
        ContentType $contentType,
        OutputLanguage $language,
        string $userPrompt,
        ?int $toneId = null,
    ): Generation {
        if (! $this->creditService->hasCredits($user, 1)) {
            throw new RuntimeException('Insufficient credits.');
        }

        $tone = $toneId ? UserTone::where('id', $toneId)->where('user_id', $user->id)->first() : null;

        $fullPrompt = $this->promptBuilder->build(
            $contentType,
            $userPrompt,
            $tone?->description,
            $language,
        );

        return DB::transaction(function () use ($user, $contentType, $language, $userPrompt, $tone, $fullPrompt) {
            $this->creditService->deduct($user, 1, "Content generation: {$contentType->label()}");

            return Generation::create([
                'user_id' => $user->id,
                'tone_id' => $tone?->id,
                'content_type' => $contentType,
                'output_language' => $language,
                'user_prompt' => $userPrompt,
                'tone_snapshot' => $tone?->description,
                'full_prompt' => $fullPrompt,
                'status' => 'pending',
                'credits_used' => 1,
            ]);
        });
    }
}
