<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Controllers
|--------------------------------------------------------------------------
*/
use App\Http\Controllers\AuthController;
use App\Http\Controllers\RecaptchaController;
use App\Http\Controllers\UserController;

use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\StockMovementController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\OwnerDashboardController;
use App\Http\Controllers\Api\AnalyticsController;

/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
*/
Route::post('/login', [AuthController::class, 'login']);
Route::post('/verify-recaptcha', [RecaptchaController::class, 'verify']);

/*
|--------------------------------------------------------------------------
| Protected Routes
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {

    /*
    |--------------------------------------------------------------------------
    | USER SESSION (WAJIB FRONTEND)
    |--------------------------------------------------------------------------
    */
    Route::get('/user', fn (Request $request) => $request->user());
    Route::get('/me', fn (Request $request) => $request->user());
    Route::post('/logout', [AuthController::class, 'logout']);

    /*
    |--------------------------------------------------------------------------
    | ADMIN ONLY
    |--------------------------------------------------------------------------
    */
    Route::middleware('role:admin')->group(function () {

        // 🔐 Manajemen User (HANYA ADMIN)
        Route::apiResource('users', UserController::class);

    });

    /*
    |--------------------------------------------------------------------------
    | ADMIN & STAFF (SEMUA KECUALI DATA USER)
    |--------------------------------------------------------------------------
    */
    Route::middleware('role:admin,staff')->group(function () {

        // 📊 Dashboard / BI
        Route::get('dashboard/top-selling', [DashboardController::class, 'getTopSellingProducts']);
        Route::get('dashboard/stock-prediction', [DashboardController::class, 'getStockPrediction']);
        Route::get('dashboard/monthly-report', [DashboardController::class, 'getMonthlyReport']);
        Route::get('dashboard/stock-movement-report', [DashboardController::class, 'getStockMovementReport']);
        Route::get('dashboard/monthly-product-report', [DashboardController::class, 'getMonthlyProductReport']);

        // 📈 Analytics
        Route::get('analytics/monthly-stock', [AnalyticsController::class, 'monthlyStock']);
        Route::get('analytics/stock-summary', [AnalyticsController::class, 'stockSummary']);

        // 🗂 Master Data
        Route::apiResource('categories', CategoryController::class);
        Route::apiResource('products', ProductController::class);

        // 📦 Stock Movement
        Route::get('stock-movements', [StockMovementController::class, 'index']);
        Route::post('stock-movements', [StockMovementController::class, 'store']);

        // 🔔 Notifications
        Route::get('notifications/unread', [NotificationController::class, 'unread']);
        Route::post('notifications/mark-all-read', [NotificationController::class, 'markAllAsRead']);

    });

    /*
    |--------------------------------------------------------------------------
    | OWNER ONLY (READ ONLY)
    |--------------------------------------------------------------------------
    */
    Route::middleware('role:owner')->group(function () {

        Route::get('owner/stocks', [OwnerDashboardController::class, 'stock']);

    });

});
