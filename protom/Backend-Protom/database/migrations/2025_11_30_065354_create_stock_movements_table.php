<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('stock_movements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('restrict'); // Siapa yang mencatat
            $table->foreignId('product_id')->constrained('products')->onDelete('cascade'); // Produk yang terpengaruh
            
            // Kolom Pergerakan Stok
            $table->enum('movement_type', ['in', 'out']); // 'in' (masuk/pembelian) atau 'out' (keluar/penjualan)
            $table->integer('quantity'); // Jumlah unit yang bergerak
            $table->timestamp('movement_date')->useCurrent(); // Tanggal dan waktu pergerakan
            
            $table->decimal('price_at_movement', 10, 2)->nullable(); // Harga saat pergerakan (jual/beli)
            $table->text('notes')->nullable();
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('stock_movements');
    }
};