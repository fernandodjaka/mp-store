<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreStockMovementRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    public function rules(): array
    {
        return [
            'product_id' => 'required|exists:products,id',
            'movement_type' => ['required', Rule::in(['in', 'out'])],
            'quantity' => 'required|integer|min:1',
            'notes' => 'nullable|string|max:500',
            'price_at_movement' => 'nullable|numeric|min:0',
        ];
    }
}