<?php

namespace App\Http\Requests;

use App\Enums\ContentType;
use App\Enums\OutputLanguage;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class GenerateContentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'content_type' => ['required', Rule::enum(ContentType::class)],
            'output_language' => ['required', Rule::enum(OutputLanguage::class)],
            'user_prompt' => ['required', 'string', 'min:10', 'max:2000'],
            'tone_id' => ['nullable', 'exists:user_tones,id'],
        ];
    }
}
