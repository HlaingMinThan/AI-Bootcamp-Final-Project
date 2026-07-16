<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateToneRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('user_tones')
                    ->where('user_id', $this->user()->id)
                    ->ignore($this->route('tone')),
            ],
            'description' => ['required', 'string', 'max:2000'],
            'sample_content' => ['nullable', 'string', 'max:5000'],
        ];
    }
}
