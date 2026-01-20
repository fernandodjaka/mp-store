<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    /**
     * Mengambil data analitik untuk grafik bulanan (Stok Masuk vs Keluar).
     * Endpoint ini mengembalikan data yang dikelompokkan per bulan.
     */
    public function monthlyStock(Request $request)
    {
        // Ambil tahun dari request atau gunakan tahun saat ini
        $year = $request->input('year', date('Y'));

        // Query agregasi per bulan
        $data = StockMovement::select(
            // Menggunakan DATE_FORMAT untuk MySQL. Sesuaikan jika menggunakan PostgreSQL (TO_CHAR)
            DB::raw("DATE_FORMAT(movement_date, '%Y-%m') as month"),
            DB::raw("SUM(CASE WHEN movement_type = 'in' THEN quantity ELSE 0 END) as total_in"),
            DB::raw("SUM(CASE WHEN movement_type = 'out' THEN quantity ELSE 0 END) as total_out")
        )
        ->whereYear('movement_date', $year)
        ->groupBy('month')
        ->orderBy('month', 'asc')
        ->get();

        return response()->json([
            'year' => $year,
            'data' => $data
        ]);
    }

    /**
     * Laporan ringkasan stok (Total Masuk/Keluar) dalam periode tertentu.
     * Berguna untuk melihat total pergerakan stok.
     */
    public function stockSummary(Request $request)
    {
        // Default ke bulan ini jika tidak ada filter
        $startDate = $request->input('start_date', now()->startOfMonth()->toDateString());
        $endDate = $request->input('end_date', now()->endOfMonth()->toDateString());

        $summary = StockMovement::select(
            'movement_type',
            DB::raw('SUM(quantity) as total_quantity'),
            DB::raw('COUNT(id) as transaction_count')
        )
        // Filter berdasarkan rentang tanggal (inklusif)
        ->whereBetween('movement_date', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
        ->groupBy('movement_type')
        ->get();

        return response()->json([
            'period' => [
                'start' => $startDate,
                'end' => $endDate
            ],
            'summary' => $summary
        ]);
    }
}