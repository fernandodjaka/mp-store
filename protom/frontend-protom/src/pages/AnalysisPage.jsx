import React, { useEffect, useState } from "react";
import { Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import {
  Loader2,
  AlertTriangle,
  RefreshCw,
  Printer,
  Download,
  Info,
} from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import { useAuth } from "../context/AuthContext";

ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  ArcElement
);

const AnalysisPage = () => {
  const { api } = useAuth();

  /* ================= STATE ================= */
  const [topSelling, setTopSelling] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [stockMovementReport, setStockMovementReport] = useState([]);
  const [monthlyProductReport, setMonthlyProductReport] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [message, setMessage] = useState("");

  const [timeRange, setTimeRange] = useState("month");
  const [selectedYear, setSelectedYear] = useState(
    new Date().getFullYear()
  );

  /* ================= PRINT STYLE ================= */
  useEffect(() => {
    const styleId = "analytics-print-style";
    if (document.getElementById(styleId)) return;

    const style = document.createElement("style");
    style.id = styleId;
    style.innerHTML = `
      @media print {
        body * { visibility: hidden; }
        #analytics-print, #analytics-print * {
          visibility: visible;
        }
        #analytics-print {
          position: absolute;
          left: 0;
          top: 0;
          width: 100%;
        }
      }
    `;
    document.head.appendChild(style);
    return () => style.remove();
  }, []);

  /* ================= LOAD DATA ================= */
  const loadData = async (opts = { silent: false }) => {
    const silent = opts.silent ?? false;
    silent ? setRefreshing(true) : setLoading(true);
    setMessage("");

    try {
      const [topRes, predRes, stockRes, monthlyRes] =
        await Promise.all([
          api.get(
            `/dashboard/top-selling?range=${timeRange}&year=${selectedYear}`
          ),
          api.get("/dashboard/stock-prediction"),
          api.get(
            `/dashboard/stock-movement-report?range=${timeRange}&year=${selectedYear}`
          ),
          api.get(
            `/dashboard/monthly-product-report?year=${selectedYear}`
          ),
        ]);

      setTopSelling(topRes.data?.data || []);
      setPredictions(predRes.data?.data || []);
      setStockMovementReport(stockRes.data?.data || []);
      setMonthlyProductReport(monthlyRes.data?.data || []);
    } catch (err) {
      setMessage("Gagal memuat data analitik.");
    } finally {
      silent ? setRefreshing(false) : setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [timeRange, selectedYear]);

  useEffect(() => {
    const interval = setInterval(
      () => loadData({ silent: true }),
      60000
    );
    return () => clearInterval(interval);
  }, [timeRange, selectedYear]);

  /* ================= EMPTY DATA CHECK ================= */
  const isYearEmpty =
    topSelling.length === 0 &&
    stockMovementReport.length === 0 &&
    monthlyProductReport.length === 0;

  /* ================= HELPERS ================= */
  const monthsLabels = [
    "Januari","Februari","Maret","April","Mei","Juni",
    "Juli","Agustus","September","Oktober","November","Desember",
  ];

  const chartColors = [
    "rgba(59,130,246,0.8)",
    "rgba(16,185,129,0.8)",
    "rgba(245,158,11,0.8)",
    "rgba(239,68,68,0.8)",
    "rgba(139,92,246,0.8)",
    "rgba(20,184,166,0.8)",
    "rgba(249,115,22,0.8)",
  ];

  const getMonthlyGroupedData = () => {
    const products = [
      ...new Set(monthlyProductReport.map(i => i.product_name)),
    ];

    return {
      labels: monthsLabels,
      datasets: products.map((name, idx) => ({
        label: name,
        data: monthsLabels.map((_, mIdx) => {
          const found = monthlyProductReport.find(
            d =>
              d.product_name === name &&
              Number(d.month) === mIdx + 1
          );
          return found ? found.total_out : 0;
        }),
        backgroundColor: chartColors[idx % chartColors.length],
        borderRadius: 4,
      })),
    };
  };

  const getRunoutInfo = (item) => {
    const predicted = Number(item.predicted_need_7_days || 0);
    const dailyRate = predicted / 7;
    const daysLeft =
      dailyRate > 0
        ? Math.max(
            0,
            Math.ceil(item.current_stock / dailyRate)
          )
        : 0;

    return daysLeft === 0
      ? "Habis hari ini"
      : `≈ ${daysLeft} hari`;
  };

  const exportExcel = () => {
    const rows = topSelling
      .map(
        i =>
          `<tr><td>${i.product?.name}</td><td>${i.total_quantity_out}</td></tr>`
      )
      .join("");

    const html = `
      <table border="1">
        <tr><th>Produk</th><th>Qty</th></tr>
        ${rows}
      </table>
    `;

    const blob = new Blob([html], {
      type: "application/vnd.ms-excel",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `analisa-${selectedYear}.xls`;
    a.click();
  };

  /* ================= ACTIONS ================= */
  const actions = (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <select
        value={selectedYear}
        onChange={(e) =>
          setSelectedYear(Number(e.target.value))
        }
        className="px-3 py-2 border rounded-md bg-white"
      >
        {[2022, 2023, 2024, 2025, 2026].map((y) => (
          <option key={y} value={y}>
            Tahun {y}
          </option>
        ))}
      </select>

      <div className="flex bg-gray-100 p-1 rounded-lg border">
        <button
          onClick={() => setTimeRange("week")}
          className={`px-3 py-1.5 rounded-md ${
            timeRange === "week" &&
            "bg-white shadow text-blue-600 font-bold"
          }`}
        >
          Minggu
        </button>
        <button
          onClick={() => setTimeRange("month")}
          className={`px-3 py-1.5 rounded-md ${
            timeRange === "month" &&
            "bg-white shadow text-blue-600 font-bold"
          }`}
        >
          Bulan
        </button>
      </div>

      <button
        onClick={() => loadData({ silent: true })}
        className="inline-flex items-center gap-2 px-3 py-2 bg-white border rounded-md"
      >
        <RefreshCw className="w-4 h-4" /> Refresh
      </button>

      <button
        onClick={() => window.print()}
        className="inline-flex items-center gap-2 px-3 py-2 bg-white border rounded-md"
      >
        <Printer className="w-4 h-4" /> Cetak
      </button>

      <button
        onClick={exportExcel}
        className="inline-flex items-center gap-2 px-3 py-2 bg-white border rounded-md"
      >
        <Download className="w-4 h-4" /> Export
      </button>
    </div>
  );

  /* ================= RENDER ================= */
  return (
    <AdminLayout
      title="Analisis BI"
      subtitle={`Data Tahun ${selectedYear}`}
      actions={actions}
    >
      {message && (
        <div className="mb-4 p-3 bg-red-50 border text-red-700 rounded">
          {message}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12 text-gray-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          Memuat data...
        </div>
      ) : (
        <div id="analytics-print" className="space-y-8">

          {isYearEmpty && (
            <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <Info className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <p className="font-semibold text-blue-700">
                  Belum ada data untuk tahun {selectedYear}
                </p>
                <p className="text-sm text-blue-600">
                  Silakan pilih tahun lain atau lakukan transaksi terlebih dahulu.
                </p>
              </div>
            </div>
          )}

          {/* === GRAFIK BULANAN === */}
          <div className="bg-white p-6 border rounded-xl shadow-sm">
            <h3 className="text-lg font-semibold mb-6">
              Qty Keluar Produk per Bulan
            </h3>
            <div className="h-80">
              <Bar data={getMonthlyGroupedData()} />
            </div>
          </div>

          {/* === PIE & TOP SELLING === */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white p-4 border rounded-xl shadow-sm">
              <h3 className="text-lg font-semibold mb-4">
                Persentase Stok Keluar
              </h3>
              <div className="h-64">
                <Pie
                  data={{
                    labels: topSelling.map(i => i.product?.name),
                    datasets: [{
                      data: topSelling.map(i => i.total_quantity_out),
                      backgroundColor: chartColors,
                    }]
                  }}
                />
              </div>
            </div>

            <div className="lg:col-span-2 bg-white p-4 border rounded-xl shadow-sm">
              <h3 className="text-lg font-semibold mb-4">
                Top 10 Produk Terlaris
              </h3>
              <div className="h-64">
                <Bar
                  data={{
                    labels: topSelling.map(i => i.product?.name),
                    datasets: [{
                      label: "Qty Keluar",
                      data: topSelling.map(i => i.total_quantity_out),
                      backgroundColor: chartColors,
                    }]
                  }}
                />
              </div>
            </div>
          </div>

          {/* === ANALISA STOK === */}
          <div className="bg-white p-4 border rounded-xl shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              <h3 className="text-lg font-semibold">
                Analisa Kebutuhan Stok
              </h3>
            </div>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {predictions.map((item) => (
                <div
                  key={item.id}
                  className="p-3 border rounded-lg flex justify-between"
                >
                  <div>
                    <p className="font-bold text-sm">{item.name}</p>
                    <p className="text-xs text-gray-500">
                      Habis: {getRunoutInfo(item)}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 text-xs font-bold rounded-full ${
                      item.action_needed === "Segera Restock"
                        ? "bg-red-100 text-red-600"
                        : "bg-emerald-100 text-emerald-600"
                    }`}
                  >
                    {item.action_needed}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* === STOCK MOVEMENT === */}
          <div className="bg-white p-4 border rounded-xl shadow-sm">
            <h3 className="text-lg font-semibold mb-4">
              Laporan Keluar Masuk Barang
            </h3>
            <div className="h-72">
              <Bar
                data={{
                  labels: stockMovementReport.map(i => i.date),
                  datasets: [
                    {
                      label: "Masuk",
                      data: stockMovementReport.map(i => i.total_in),
                      backgroundColor: "rgba(16,185,129,0.7)",
                    },
                    {
                      label: "Keluar",
                      data: stockMovementReport.map(i => i.total_out),
                      backgroundColor: "rgba(239,68,68,0.7)",
                    },
                  ],
                }}
              />
            </div>
          </div>

        </div>
      )}
    </AdminLayout>
  );
};

export default AnalysisPage;
