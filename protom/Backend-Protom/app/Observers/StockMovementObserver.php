<?php

namespace App\Observers;

use App\Models\StockMovement;
use App\Models\Product;
use App\Models\User; // Digunakan untuk mengirim notifikasi ke Admin
use App\Notifications\LowStockAlert;
use Illuminate\Support\Facades\Log;

class StockMovementObserver
{
    /**
     * Handle the StockMovement "created" event.
     * Logika ini dijalankan setelah StockMovement baru berhasil disimpan.
     */
    public function created(StockMovement $movement): void
    {
        // 1. Ambil produk terkait
        $product = $movement->product;

        // 2. Perbarui stok
        if ($movement->movement_type === 'in') {
            $product->increment('stock', $movement->quantity);
        } elseif ($movement->movement_type === 'out') {
            // Pastikan stok tidak negatif
            $newStock = $product->stock - $movement->quantity;
            $product->stock = max(0, $newStock);
            $product->save();
        }
        
        // 3. Cek Notifikasi Stok Menipis (Hanya untuk pergerakan 'out')
        if ($movement->movement_type === 'out') {
            $this->checkLowStockAlert($product);
        }
    }

    /**
     * Memeriksa apakah stok produk berada di bawah batas minimum dan mengirim notifikasi.
     */
    protected function checkLowStockAlert(Product $product): void
    {
        if ($product->stock <= $product->min_stock_limit) {
            // Kirim ke seluruh admin/user yang ada agar notifikasi muncul di akun mana pun yang login
            $admins = User::all();

            $admins->each(function ($admin) use ($product) {
                // Hindari duplikasi notifikasi unread untuk produk yang sama
                $alreadyUnread = $admin->notifications()
                    ->where('type', LowStockAlert::class)
                    ->whereNull('read_at')
                    ->where('data->product_id', $product->id)
                    ->exists();

                if (!$alreadyUnread) {
                    $admin->notify(new LowStockAlert($product));
                    Log::info("Low Stock Alert sent for product ID: {$product->id} to user ID: {$admin->id}");
                }
            });
        }
    }
}
