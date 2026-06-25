<?php

namespace App\Http\Requests\ClientAdmin;

use Illuminate\Foundation\Http\FormRequest;

class ApproveBookingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'deposit_amount' => ['nullable', 'numeric', 'min:0', 'max:999999.99'],
            'admin_note' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
