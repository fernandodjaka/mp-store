<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\StockMovement;
use App\Models\Product;
use App\Http\Requests\StoreStockMovementRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\JsonResponse;

class StockMovementController extends Controller
{
    /**
     * List pergerakan stok
     * (Admin & Staff)
     */
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => StockMovement::with(['product:id,name', 'user:id,name'])
                ->latest()
                ->paginate(20)
        ]);
    }

    /**
     * Simpan pergerakan stok
     */
    public function store(StoreStockMovementRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['user_id'] = Auth::id();
        $data['movement_date'] = now();

        return DB::transaction(function () use ($data) {

            $product = Product::lockForUpdate()->findOrFail($data['product_id']);

            // ❌ Cegah stok minus
            if (
                $data['movement_type'] === 'out' &&
                $product->stock < $data['quantity']
            ) {
                return response()->json([
                    'message' => 'Stok tidak mencukupi'
                ], 422);
            }

            // ✅ Simpan movement (observer akan update stok)
            $movement = StockMovement::create($data);

            return response()->json([
                'message' => 'Pergerakan stok berhasil dicatat',
                'data' => $movement
            ], 201);
        });
    }
}
