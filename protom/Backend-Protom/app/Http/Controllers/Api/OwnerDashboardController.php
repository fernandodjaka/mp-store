<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;

class OwnerDashboardController extends Controller
{
    public function stock()
    {
        return response()->json([
            'data' => Product::select(
                'id',
                'name',
                'sku',
                'stock',
                'selling_price'
            )->orderBy('name')->get()
        ]);
    }
}
