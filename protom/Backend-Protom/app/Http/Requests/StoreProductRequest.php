<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    public function rules(): array
    {
        return [
            'category_id' => [
                'required',
                'exists:categories,id'
            ],

            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('products', 'name'),
            ],

            // 🔥 SKU WAJIB & TIDAK BOLEH 0
            'sku' => [
                'required',
                'string',
                'max:50',
                'not_in:0',
                'regex:/^(?!0+$).+$/',
                Rule::unique('products', 'sku'),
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

    public function messages(): array
    {
        return [
            'sku.required' => 'SKU wajib diisi.',
            'sku.not_in'   => 'SKU tidak boleh bernilai 0.',
            'sku.regex'    => 'SKU tidak boleh hanya berisi angka nol.',
            'sku.unique'   => 'SKU sudah digunakan.',
        ];
    }
}
