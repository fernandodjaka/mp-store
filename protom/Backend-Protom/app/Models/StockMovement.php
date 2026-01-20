<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StockMovement extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'user_id',
        'product_id',
        'movement_type',
        'quantity',
        'movement_date',
        'price_at_movement',
        'notes',
    ];

    /**
     * Relasi: Pergerakan dimiliki oleh satu Produk.
     */
    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    /**
     * Relasi: Pergerakan dicatat oleh satu User.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}