<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateProductRequest;
use Illuminate\Http\JsonResponse;

class ProductController extends Controller
{
    /**
     * List produk
     * (Admin & Staff)
     */
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => Product::with('category')
                ->latest()
                ->get()
        ]);
    }

    /**
     * Simpan produk baru
     */
    public function store(StoreProductRequest $request): JsonResponse
    {
        $data = $request->validated();

        // Default stock
        $data['stock'] = $data['stock'] ?? 0;

        $product = Product::create($data);

        return response()->json([
            'message' => 'Produk baru berhasil dibuat.',
            'data' => $product
        ], 201);
    }

    /**
     * Update produk
     */
    public function update(UpdateProductRequest $request, Product $product): JsonResponse
    {
        $product->update($request->validated());

        return response()->json([
            'message' => 'Produk berhasil diperbarui.',
            'data' => $product
        ]);
    }

    /**
     * Hapus produk
     */
    public function destroy(Product $product): JsonResponse
    {
        // 🔐 Cegah hapus produk yang sudah punya histori stok
        if ($product->movements()->exists()) {
            return response()->json([
                'message' => 'Gagal menghapus. Produk ini sudah memiliki catatan pergerakan stok.'
            ], 409);
        }

        $product->delete();

        return response()->json([
            'message' => 'Produk berhasil dihapus.'
        ]);
    }
}
