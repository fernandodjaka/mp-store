import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package, LogOut, User, RefreshCw, ShieldAlert, Search, Boxes, TrendingUp,
  Moon, Sun, FileText, FileSpreadsheet, X, Calendar
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Import Chart.js untuk menyamakan dengan halaman BI
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';

import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Registrasi ChartJS
ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend, ArcElement);

const OwnerDashboard = () => {
  const { user, api, logout } = useAuth();
  const navigate = useNavigate();

  const [stocks, setStocks] = useState([]);
  const [monthlyProductReport, setMonthlyProductReport] = useState([]); // State baru Jan-Des
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [darkMode, setDarkMode] = useState(localStorage.getItem('darkMode') === 'true');

  /* ===== PDF PREVIEW ===== */
  const [pdfUrl, setPdfUrl] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  /* ===================== DARK MODE ===================== */
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  /* ===================== AUTH & FETCH ===================== */
  useEffect(() => {
    if (!user) return;
    if (user.role !== 'owner') {
      navigate('/dashboard');
      return;
    }
    fetchAllData();
  }, [user]);

  const fetchAllData = async () => {
    setLoading(true);
    setError('');
    try {
      // Mengambil data stok dan data laporan bulanan (Jan-Des) secara bersamaan
      const [resStocks, resMonthly] = await Promise.all([
        api.get('/owner/stocks'),
        api.get('/dashboard/monthly-product-report')
      ]);
      setStocks(resStocks.data.data || []);
      setMonthlyProductReport(resMonthly.data.data || []);
    } catch (err) {
      if ([401, 419].includes(err.response?.status)) {
        logout();
        navigate('/login');
        return;
      }
      setError(err.response?.data?.message || 'Gagal memuat data dashboard');
    } finally {
      setLoading(false);
    }
  };

  /* ===================== DATA PROCESSING ===================== */
  const filteredStocks = useMemo(() => {
    return stocks.filter(item =>
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      (item.sku && item.sku.toLowerCase().includes(search.toLowerCase()))
    );
  }, [stocks, search]);

  const totalProducts = stocks.length;
  const totalStock = stocks.reduce((sum, i) => sum + Number(i.stock || 0), 0);

  const chartColors = [
    "rgba(59, 130, 246, 0.8)", "rgba(16, 185, 129, 0.8)", "rgba(245, 158, 11, 0.8)",
    "rgba(239, 68, 68, 0.8)", "rgba(139, 92, 246, 0.8)", "rgba(20, 184, 166, 0.8)",
    "rgba(249, 115, 22, 0.8)",
  ];

  /* ===================== CHART CONFIGS ===================== */
  
  // 1. Grafik Top 10 Berwarna (Sama dengan Analitik BI)
  const top10Data = {
    labels: [...stocks].sort((a, b) => b.stock - a.stock).slice(0, 10).map(i => i.name),
    datasets: [{
      label: 'Jumlah Stok',
      data: [...stocks].sort((a, b) => b.stock - a.stock).slice(0, 10).map(i => i.stock),
      backgroundColor: chartColors, // Membuat batang warna-warni
      borderRadius: 5,
    }]
  };

  // 2. Grafik Pie dengan Persentase
  const pieData = {
    labels: [...stocks].sort((a, b) => b.stock - a.stock).slice(0, 5).map(i => i.name),
    datasets: [{
      data: [...stocks].sort((a, b) => b.stock - a.stock).slice(0, 5).map(i => i.stock),
      backgroundColor: chartColors,
      borderColor: darkMode ? "#1f2937" : "#fff",
      borderWidth: 2,
    }]
  };

  // 3. Grafik Batang Tahunan (Jan-Des)
  const monthsLabels = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  const getMonthlyGroupedData = () => {
    const productNames = [...new Set(monthlyProductReport.map(item => item.product_name))].slice(0, 5);
    return {
      labels: monthsLabels,
      datasets: productNames.map((name, index) => ({
        label: name,
        data: monthsLabels.map((_, mIndex) => {
          const found = monthlyProductReport.find(d => d.product_name === name && parseInt(d.month) === mIndex + 1);
          return found ? found.total_out : 0;
        }),
        backgroundColor: chartColors[index % chartColors.length],
        borderRadius: 4,
      }))
    };
  };

  /* ===================== EXPORTS ===================== */
  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(filteredStocks);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Stok');
    XLSX.writeFile(wb, 'stok-produk.xlsx');
  };

  const exportPDF = () => {
    if (filteredStocks.length === 0) return;
    const doc = new jsPDF('p', 'mm', 'a4');
    doc.text('Laporan Stok Produk', 14, 16);
    autoTable(doc, {
      startY: 22,
      head: [['Nama', 'SKU', 'Harga', 'Stok']],
      body: filteredStocks.map(i => [i.name, i.sku || '-', `Rp ${Number(i.selling_price || 0).toLocaleString('id-ID')}`, i.stock])
    });
    setPdfUrl(URL.createObjectURL(doc.output('blob')));
    setShowPreview(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <RefreshCw className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      {/* HEADER */}
      <header className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold">Owner Dashboard</h1>
            <p className="text-sm text-gray-500">Monitoring & Analitik Gudang</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-xl border dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="hidden md:flex items-center gap-2 text-sm bg-gray-50 dark:bg-gray-700 px-3 py-2 rounded-xl">
              <User size={16} /> {user?.name}
            </div>
            <button onClick={logout} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 text-sm font-medium">
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {error && (
          <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex justify-between items-center text-red-700">
            <div className="flex gap-3"><ShieldAlert /> <p>{error}</p></div>
            <button onClick={fetchAllData} className="p-2 hover:bg-red-100 rounded-lg"><RefreshCw size={18} /></button>
          </div>
        )}

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border dark:border-gray-700 flex gap-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl text-blue-600"><Boxes /></div>
            <div><p className="text-sm text-gray-500">Jenis Produk</p><p className="text-2xl font-bold">{totalProducts}</p></div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border dark:border-gray-700 flex gap-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-xl text-green-600"><Package /></div>
            <div><p className="text-sm text-gray-500">Total Stok Fisik</p><p className="text-2xl font-bold">{totalStock.toLocaleString()}</p></div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border dark:border-gray-700 flex gap-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-xl text-purple-600"><TrendingUp /></div>
            <div><p className="text-sm text-gray-500">Pertumbuhan</p><p className="text-2xl font-bold text-green-500">Stabil</p></div>
          </div>
        </div>

        {/* GRAFIK BARU TAHUNAN (JAN-DES) */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border dark:border-gray-700 shadow-sm">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2"><Calendar size={20} className="text-blue-500"/> Tren Pengeluaran Produk Per Bulan</h3>
          <div className="h-80">
            <Bar 
              data={getMonthlyGroupedData()} 
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { 
                  legend: { position: 'bottom', labels: { color: darkMode ? '#ccc' : '#666', usePointStyle: true } },
                  tooltip: { mode: 'index', intersect: false }
                },
                scales: { 
                  y: { grid: { color: darkMode ? '#374151' : '#f3f4f6' }, ticks: { color: darkMode ? '#9ca3af' : '#6b7280' } },
                  x: { grid: { display: false }, ticks: { color: darkMode ? '#9ca3af' : '#6b7280' } }
                }
              }} 
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* GRAFIK PIE PERSENTASE */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border dark:border-gray-700 shadow-sm">
            <h3 className="text-md font-bold mb-4">Komposisi Stok</h3>
            <div className="h-64">
              <Pie 
                data={pieData} 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: 'bottom', labels: { color: darkMode ? '#ccc' : '#666', usePointStyle: true } },
                    tooltip: {
                      callbacks: {
                        label: (ctx) => {
                          const val = ctx.parsed;
                          const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                          const perc = ((val / total) * 100).toFixed(1);
                          return `${ctx.label}: ${perc}% (${val} unit)`;
                        }
                      }
                    }
                  }
                }}
              />
            </div>
          </div>

          {/* GRAFIK TOP 10 BERWARNA */}
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-2xl border dark:border-gray-700 shadow-sm">
            <h3 className="text-md font-bold mb-4">Top 10 Stok Terbanyak</h3>
            <div className="h-64">
              <Bar 
                data={top10Data} 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: { 
                    x: { grid: { display: false }, ticks: { color: darkMode ? '#9ca3af' : '#6b7280' } },
                    y: { ticks: { color: darkMode ? '#9ca3af' : '#6b7280' } }
                  }
                }}
              />
            </div>
          </div>
        </div>

        {/* TABLE SECTION */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 overflow-hidden shadow-sm">
          <div className="p-4 border-b dark:border-gray-700 flex flex-wrap justify-between items-center gap-4">
            <h3 className="font-bold">Daftar Inventaris Terkini</h3>
            <div className="flex gap-2 items-center">
              <button onClick={exportExcel} className="px-4 py-2 rounded-xl bg-green-50 text-green-600 hover:bg-green-100 flex items-center gap-2 text-sm font-semibold transition-colors">
                <FileSpreadsheet size={16} /> Excel
              </button>
              <button onClick={exportPDF} className="px-4 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 flex items-center gap-2 text-sm font-semibold transition-colors">
                <FileText size={16} /> PDF
              </button>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Cari produk..."
                  className="pl-9 pr-4 py-2 border dark:border-gray-700 rounded-xl text-sm dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 outline-none w-full md:w-64"
                />
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th className="p-4 text-left">Nama Produk</th>
                  <th className="p-4 text-left">SKU</th>
                  <th className="p-4 text-right">Harga Jual</th>
                  <th className="p-4 text-center">Stok</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-gray-700">
                {filteredStocks.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="p-4 font-medium">{item.name}</td>
                    <td className="p-4 text-gray-500 font-mono">{item.sku || '-'}</td>
                    <td className="p-4 text-right">Rp {Number(item.selling_price || 0).toLocaleString('id-ID')}</td>
                    <td className="p-4 text-center">
                      <span className={`px-3 py-1 rounded-full font-bold ${item.stock < 10 ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                        {item.stock}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* PDF MODAL */}
      {showPreview && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 w-full max-w-5xl h-[90vh] rounded-2xl relative shadow-2xl overflow-hidden">
            <div className="p-4 border-b dark:border-gray-700 flex justify-between items-center">
              <h3 className="font-bold">Preview Laporan PDF</h3>
              <button onClick={() => setShowPreview(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-transform hover:rotate-90">
                <X />
              </button>
            </div>
            <iframe src={pdfUrl} className="w-full h-full" />
          </div>
        </div>
      )}
    </div>
  );
};

export default OwnerDashboard;