<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\StockMovement;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    /**
     * Tentukan tanggal awal berdasarkan range & year
     */
    private function getStartDate(string $range, int $year)
    {
        if ($range === 'week') {
            return now()->setYear($year)->startOfWeek();
        }

        // default: month
        return now()->setYear($year)->startOfMonth();
    }

    /**
     * ===============================
     * TOP SELLING PRODUCTS
     * ===============================
     */
    public function getTopSellingProducts(Request $request)
    {
        $range = $request->query('range', 'month');
        $year  = (int) $request->query('year', now()->year);

        $startDate = $this->getStartDate($range, $year);

        $data = StockMovement::select(
                'product_id',
                DB::raw('CAST(SUM(quantity) AS UNSIGNED) AS total_quantity_out')
            )
            ->where('movement_type', 'out')
            ->whereYear('movement_date', $year)
            ->where('movement_date', '>=', $startDate)
            ->groupBy('product_id')
            ->orderByDesc('total_quantity_out')
            ->with('product:id,name')
            ->limit(10)
            ->get();

        return response()->json(['data' => $data], 200);
    }

    /**
     * ===============================
     * STOCK MOVEMENT REPORT (HARIAN)
     * ===============================
     */
    public function getStockMovementReport(Request $request)
    {
        $range = $request->query('range', 'month');
        $year  = (int) $request->query('year', now()->year);

        $startDate = $this->getStartDate($range, $year);

        $report = StockMovement::select(
                DB::raw("DATE(movement_date) as date"),
                DB::raw("CAST(SUM(CASE WHEN movement_type = 'in' THEN quantity ELSE 0 END) AS UNSIGNED) as total_in"),
                DB::raw("CAST(SUM(CASE WHEN movement_type = 'out' THEN quantity ELSE 0 END) AS UNSIGNED) as total_out")
            )
            ->whereYear('movement_date', $year)
            ->where('movement_date', '>=', $startDate)
            ->groupBy('date')
            ->orderBy('date', 'asc')
            ->get();

        return response()->json(['data' => $report], 200);
    }

    /**
     * ===============================
     * STOCK PREDICTION (7 HARI)
     * ===============================
     * ⚠️ Tetap pakai 30 hari terakhir (tidak difilter year)
     */
    public function getStockPrediction()
    {
        $historyDays    = 30;
        $predictionDays = 7;
        $cutoffDate     = now()->subDays($historyDays);

        $products = Product::all()->map(function ($product) use (
            $cutoffDate,
            $historyDays,
            $predictionDays
        ) {
            $totalOut = StockMovement::where('product_id', $product->id)
                ->where('movement_type', 'out')
                ->where('movement_date', '>=', $cutoffDate)
                ->sum('quantity');

            $dailyAverage = $totalOut > 0
                ? $totalOut / $historyDays
                : 0;

            $predictedNeed = (int) ceil($dailyAverage * $predictionDays);

            return [
                'id' => $product->id,
                'name' => $product->name,
                'current_stock' => $product->stock,
                'predicted_need_7_days' => $predictedNeed,
                'action_needed' => $product->stock < $predictedNeed
                    ? 'Segera Restock'
                    : 'Aman',
            ];
        });

        return response()->json([
            'data' => $products
                ->filter(fn ($p) => $p['predicted_need_7_days'] > 0)
                ->values()
        ], 200);
    }

    /**
     * ===============================
     * MONTHLY PRODUCT REPORT
     * ===============================
     */
    public function getMonthlyProductReport(Request $request)
    {
        $year = (int) $request->query('year', now()->year);

        $report = StockMovement::select(
                DB::raw('MONTH(movement_date) as month'),
                'products.name as product_name',
                DB::raw('CAST(SUM(quantity) AS UNSIGNED) as total_out')
            )
            ->join('products', 'stock_movements.product_id', '=', 'products.id')
            ->where('movement_type', 'out')
            ->whereYear('movement_date', $year)
            ->groupBy('month', 'product_name')
            ->orderBy('month', 'asc')
            ->get();

        return response()->json(['data' => $report], 200);
    }
}
