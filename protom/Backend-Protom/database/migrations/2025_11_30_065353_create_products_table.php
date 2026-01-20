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
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained()->onDelete('cascade'); // Foreign Key ke categories
            $table->string('name')->unique();
            $table->string('sku')->unique()->nullable(); // Kode SKU, bisa opsional
            
            // Kolom Inventaris Utama
            $table->integer('stock')->default(0); // Stok saat ini
            $table->decimal('purchase_price', 10, 2)->nullable(); // Harga beli (Modal)
            $table->decimal('selling_price', 10, 2); // Harga jual
            
            // Kolom untuk Fitur Notifikasi BI
            $table->integer('min_stock_limit')->default(5); // Batas stok minimum
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};