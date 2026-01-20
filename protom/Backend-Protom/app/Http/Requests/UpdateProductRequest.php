<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    public function rules(): array
    {
        $productId = $this->route('product')->id;

        return [
            'category_id' => [
                'required',
                'exists:categories,id'
            ],

            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('products', 'name')->ignore($productId),
            ],

            // 🔥 SKU TETAP TIDAK BOLEH 0 SAAT UPDATE
            'sku' => [
                'required',
                'string',
                'max:50',
                'not_in:0',
                'regex:/^(?!0+$).+$/',
                Rule::unique('products', 'sku')->ignore($productId),
            ],

            'selling_price' => [
                'required',
                'numeric',
                'min:0'
            ],

            'purchase_price' => [
                'nullable',
                'numeric',
                'min:0'
            ],

            'min_stock_limit' => [
                'required',
                'integer',
                'min:0'
            ],

            'stock' => [
                'nullable',
                'integer',
                'min:0'
            ],
        ];
    }
}
