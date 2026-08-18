<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AdjustCreditRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->is_admin;
    }

    public function rules(): array
    {
        return [
            'amount' => 'required|integer|not_in:0',
            'reason' => 'required|string|max:255',
        ];
    }

    public function messages(): array
    {
        return [
            'amount.not_in' => 'The adjustment amount cannot be zero.',
        ];
    }
}
