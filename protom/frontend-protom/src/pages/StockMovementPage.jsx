import React, { useEffect, useState } from "react";
import { Loader2, Save, ClipboardList } from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import { useAuth } from "../context/AuthContext";

const defaultForm = {
  product_id: "",
  quantity: 1,
  price_at_movement: "",
  notes: "",
};

const StockMovementPage = ({ type = "in" }) => {
  const movementType = type === "out" ? "out" : "in";
  const { api } = useAuth();
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [history, setHistory] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, lastPage: 1 });
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const formatDate = (value) => {
    if (!value) return "-";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "short",
      timeStyle: "medium",
      timeZone: "Asia/Jakarta",
    }).format(date);
  };

  const loadProducts = async () => {
    try {
      const res = await api.get("/products");
      setProducts(res.data?.data || []);
    } catch (error) {
      setMessage("Gagal memuat daftar produk.");
    }
  };

  const loadHistory = async (page = 1) => {
    setLoadingHistory(true);
    try {
      const res = await api.get("/stock-movements", { params: { page } });
      const payload = res.data?.data;
      setHistory(payload?.data || []);
      setPagination({
        page: payload?.current_page || 1,
        lastPage: payload?.last_page || 1,
      });
    } catch (error) {
      setMessage("Gagal memuat riwayat pergerakan stok.");
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    loadProducts();
    loadHistory();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.product_id || Number(form.quantity) <= 0) {
      setMessage("Pilih produk dan isi jumlah minimal 1.");
      return;
    }
    setSaving(true);
    setMessage("");
    const payload = {
      product_id: Number(form.product_id),
      movement_type: movementType,
      quantity: Number(form.quantity),
      price_at_movement: form.price_at_movement ? Number(form.price_at_movement) : null,
      notes: form.notes || null,
    };
    try {
      await api.post("/stock-movements", payload);
      setMessage("Pergerakan stok dicatat dan stok produk diperbarui.");
      setForm(defaultForm);
      loadHistory(pagination.page);
    } catch (error) {
      const backendMsg = error.response?.data?.message || "Gagal mencatat pergerakan stok.";
      setMessage(backendMsg);
    } finally {
      setSaving(false);
    }
  };

  const filteredHistory = history.filter((row) => row.movement_type === movementType);

  return (
    <AdminLayout
      title={movementType === "in" ? "Stok Masuk" : "Stok Keluar"}
      subtitle={`Form sesuai tabel stock_movements (type: ${movementType}) dan riwayat terbaru`}
    >
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-1">
          <div className="bg-gray-50 rounded-lg p-4 border border-dashed border-gray-200">
            <div className="flex items-center gap-2 mb-3">
              <ClipboardList className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-800">Catat Pergerakan</h3>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-700">Produk</label>
                <select
                  className="w-full mt-1 rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  value={form.product_id}
                  onChange={(e) => setForm({ ...form, product_id: e.target.value })}
                >
                  <option value="">Pilih produk</option>
                  {products.map((prod) => (
                    <option key={prod.id} value={prod.id}>
                      {prod.name} ({prod.stock} stok)
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">Jumlah</label>
                  <input
                    type="number"
                    min="1"
                    className="w-full mt-1 rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Harga saat ini (opsional)</label>
                  <input
                    type="number"
                    min="0"
                    className="w-full mt-1 rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    value={form.price_at_movement}
                    onChange={(e) => setForm({ ...form, price_at_movement: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Catatan</label>
                <textarea
                  className="w-full mt-1 rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  rows="3"
                  placeholder="Contoh: Restock supplier A / Penjualan via marketplace"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Simpan Pergerakan
              </button>
              {message && <p className="text-sm text-blue-700 bg-blue-50 border border-blue-200 rounded p-2">{message}</p>}
            </form>
          </div>
        </div>

        <div className="xl:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-lg font-semibold text-gray-800">Riwayat {movementType === "in" ? "Stok Masuk" : "Stok Keluar"}</h3>
              <p className="text-sm text-gray-500">Data diambil dari /api/stock-movements (paginate 20 per halaman)</p>
            </div>
            <div className="text-sm text-gray-500">
              Halaman {pagination.page} dari {pagination.lastPage}
            </div>
          </div>
          <div className="overflow-x-auto border border-gray-200 rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Tanggal</th>
                  <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Produk</th>
                  <th className="px-4 py-2 text-center text-xs font-semibold text-gray-500 uppercase">Tipe</th>
                  <th className="px-4 py-2 text-center text-xs font-semibold text-gray-500 uppercase">Qty</th>
                  <th className="px-4 py-2 text-right text-xs font-semibold text-gray-500 uppercase">Harga</th>
                  <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Dicatat oleh</th>
                  <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Catatan</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loadingHistory ? (
                  <tr>
                    <td colSpan="7" className="px-4 py-6 text-center text-gray-500">Memuat riwayat...</td>
                  </tr>
                ) : filteredHistory.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-4 py-6 text-center text-gray-500">Belum ada data.</td>
                  </tr>
                ) : (
                  filteredHistory.map((row) => (
                    <tr key={row.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-700">{formatDate(row.movement_date || row.created_at)}</td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-800">{row.product?.name || "-"}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${row.movement_type === 'in' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                          {row.movement_type.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center text-sm text-gray-800">{row.quantity}</td>
                      <td className="px-4 py-3 text-right text-sm text-gray-800">
                        {row.price_at_movement ? `Rp ${Number(row.price_at_movement).toLocaleString()}` : "-"}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">{row.user?.name || "-"}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{row.notes || "-"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="flex justify-between items-center mt-3">
            <button
              disabled={pagination.page <= 1}
              onClick={() => loadHistory(pagination.page - 1)}
              className="px-3 py-2 rounded-md border text-sm disabled:opacity-50 bg-white hover:bg-gray-50"
            >
              Sebelumnya
            </button>
            <button
              disabled={pagination.page >= pagination.lastPage}
              onClick={() => loadHistory(pagination.page + 1)}
              className="px-3 py-2 rounded-md border text-sm disabled:opacity-50 bg-white hover:bg-gray-50"
            >
              Selanjutnya
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default StockMovementPage;
