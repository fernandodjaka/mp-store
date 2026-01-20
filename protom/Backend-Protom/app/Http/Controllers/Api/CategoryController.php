<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class CategoryController extends Controller
{
    /**
     * List kategori
     * (Admin & Staff)
     */
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => Category::latest()->get()
        ]);
    }

    /**
     * Simpan kategori baru
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:categories,name',
        ]);

        $category = Category::create($validated);

        return response()->json([
            'message' => 'Kategori berhasil dibuat.',
            'data' => $category
        ], 201);
    }

    /**
     * Update kategori
     */
    public function update(Request $request, Category $category): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:categories,name,' . $category->id,
        ]);

        $category->update($validated);

        return response()->json([
            'message' => 'Kategori berhasil diperbarui.',
            'data' => $category
        ]);
    }

    /**
     * Hapus kategori
     */
    public function destroy(Category $category): JsonResponse
    {
        // 🔐 Cegah hapus kategori yang masih dipakai
        if ($category->products()->exists()) {
            return response()->json([
                'message' => 'Gagal menghapus. Kategori ini masih memiliki produk.'
            ], 409);
        }

        $category->delete();

        return response()->json([
            'message' => 'Kategori berhasil dihapus.'
        ]);
    }
}
