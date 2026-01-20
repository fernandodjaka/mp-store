<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
// 1. Import Model dan Observer yang diperlukan
use App\Models\StockMovement; 
use App\Observers\StockMovementObserver; 

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // 2. Daftarkan Observer di sini
        StockMovement::observe(StockMovementObserver::class);
    }
}