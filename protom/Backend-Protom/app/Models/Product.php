<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'category_id',
        'name',
        'sku',
        'stock',
        'purchase_price',
        'selling_price',
        'min_stock_limit',
    ];

    /**
     * Relasi: Sebuah Produk dimiliki oleh satu Kategori.
     */
    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * Relasi: Sebuah Produk memiliki banyak Pergerakan Stok.
     */
    public function movements()
    {
        return $this->hasMany(StockMovement::class);
    }
}