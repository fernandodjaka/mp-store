<?php

namespace App\Notifications;

use App\Models\Product;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class LowStockAlert extends Notification
{
    use Queueable;

    protected $product;
    
    public function __construct(Product $product)
    {
        $this->product = $product;
    }

    // Gunakan channel database agar SPA bisa membaca langsung dari tabel notifications
    public function via(object $notifiable): array
    {
        return ['database']; 
    }

    // Payload yang disimpan pada kolom "data"
    public function toArray(object $notifiable): array
    {
        return [
            'product_id' => $this->product->id,
            'product_name' => $this->product->name,
            'current_stock' => $this->product->stock,
            'min_limit' => $this->product->min_stock_limit,
            'message' => 'STOK MENIPIS! Stok ' . $this->product->name . ' saat ini: ' . $this->product->stock . '.',
        ];
    }
}
