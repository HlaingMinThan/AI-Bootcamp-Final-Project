<?php

namespace App\Services;

use App\Enums\ContentType;
use App\Enums\OutputLanguage;
use Illuminate\Support\Facades\File;

class PromptBuilderService
{
    public function build(ContentType $type, string $userPrompt, ?string $toneDescription, OutputLanguage $language): string
    {
        $template = File::get(app_path("Prompts/{$type->promptFile()}"));

        $toneBlock = '';
        if ($toneDescription) {
            $toneBlock = "Writing Style Instructions (MUST follow these strictly):\n---\n{$toneDescription}\n---";
        }

        $languageInstruction = match ($language) {
            OutputLanguage::English => 'Write the entire content in English.',
            OutputLanguage::Burmese => 'Write the entire content in Burmese (Myanmar language, Unicode script).',
        };

        $prompt = str_replace(
            ['{{TONE_INSTRUCTIONS}}', '{{USER_PROMPT}}', '{{OUTPUT_LANGUAGE_INSTRUCTION}}'],
            [$toneBlock, $userPrompt, $languageInstruction],
            $template,
        );

        return $prompt;
    }
}
