import React, { useEffect, useState } from "react";
import { Save, Edit, Trash2, Loader2, Plus } from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import { useAuth } from "../context/AuthContext";

const defaultForm = {
  category_id: "",
  name: "",
  sku: "",
  selling_price: "",
  purchase_price: "",
  min_stock_limit: 5,
  stock: 0,
};

const ProductManagement = () => {
  const { api } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  /* ================= LOAD DATA ================= */
  const loadData = async () => {
    setLoading(true);
    setMessage("");
    try {
      const [catRes, prodRes] = await Promise.all([
        api.get("/categories"),
        api.get("/products"),
      ]);
      setCategories(catRes.data?.data || []);
      setProducts(prodRes.data?.data || []);
    } catch (error) {
      setMessage("Gagal memuat data produk/kategori.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  /* ================= VALIDATION ================= */
  const isSkuInvalid = (sku) => {
    if (!sku) return true;
    const trimmed = sku.trim();
    if (trimmed === "") return true;
    if (/^0+$/.test(trimmed)) return true; // ❌ 0, 00, 000
    return false;
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!form.name.trim() || !form.category_id) {
      setMessage("Nama produk dan kategori wajib diisi.");
      return;
    }

    if (isSkuInvalid(form.sku)) {
      setMessage("ID produk wajib diisi dan tidak boleh bernilai 0.");
      return;
    }

    setSaving(true);

    const payload = {
      category_id: Number(form.category_id),
      name: form.name.trim(),
      sku: form.sku.trim(), // ✅ WAJIB & VALID
      selling_price: Number(form.selling_price || 0),
      purchase_price: form.purchase_price
        ? Number(form.purchase_price)
        : null,
      min_stock_limit: Number(form.min_stock_limit || 0),
      stock: Number(form.stock || 0),
    };

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        setMessage("Produk berhasil diperbarui.");
      } else {
        await api.post("/products", payload);
        setMessage("Produk berhasil ditambahkan.");
      }
      setForm(defaultForm);
      setEditingId(null);
      loadData();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Gagal menyimpan produk."
      );
    } finally {
      setSaving(false);
    }
  };

  /* ================= EDIT ================= */
  const handleEdit = (product) => {
    setEditingId(product.id);
    setForm({
      category_id: product.category_id || "",
      name: product.name || "",
      sku: product.sku || "",
      selling_price: product.selling_price || "",
      purchase_price: product.purchase_price || "",
      min_stock_limit: product.min_stock_limit ?? 5,
      stock: product.stock ?? 0,
    });
    setMessage("");
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {
    if (!window.confirm("Hapus produk ini?")) return;
    try {
      await api.delete(`/products/${id}`);
      setMessage("Produk berhasil dihapus.");
      loadData();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Gagal menghapus produk."
      );
    }
  };

  return (
    <AdminLayout
      title="Manajemen Produk"
      subtitle="CRUD produk (SKU wajib & tidak boleh 0)"
    >
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* ================= FORM ================= */}
        <div className="xl:col-span-1">
          <div className="bg-gray-50 rounded-lg p-4 border border-dashed">
            <div className="flex justify-between mb-3">
              <h3 className="text-lg font-semibold">
                {editingId ? "Edit Produk" : "Tambah Produk"}
              </h3>
              <button
                onClick={() => {
                  setEditingId(null);
                  setForm(defaultForm);
                }}
                className="text-sm text-blue-600 flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Baru
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {/* KATEGORI */}
              <div>
                <label className="text-sm font-medium">Kategori *</label>
                <select
                  required
                  className="w-full mt-1 rounded-lg border px-3 py-2"
                  value={form.category_id}
                  onChange={(e) =>
                    setForm({ ...form, category_id: e.target.value })
                  }
                >
                  <option value="">Pilih kategori</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* NAMA */}
              <div>
                <label className="text-sm font-medium">Nama Produk *</label>
                <input
                  required
                  className="w-full mt-1 rounded-lg border px-3 py-2"
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                />
              </div>

              {/* SKU */}
              <div>
                <label className="text-sm font-medium">
                  ID <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  className="w-full mt-1 rounded-lg border px-3 py-2"
                  placeholder="Contoh: PRD-001"
                  value={form.sku}
                  onChange={(e) =>
                    setForm({ ...form, sku: e.target.value })
                  }
                />
                <p className="text-xs text-gray-500">
                  ID tidak boleh bernilai 0
                </p>
              </div>

              {/* HARGA */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium">Harga Jual</label>
                  <input
                    type="number"
                    min="0"
                    className="w-full mt-1 rounded-lg border px-3 py-2"
                    value={form.selling_price}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        selling_price: e.target.value,
                      })
                    }
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">
                    Harga Beli (opsional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    className="w-full mt-1 rounded-lg border px-3 py-2"
                    value={form.purchase_price}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        purchase_price: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              {/* STOK */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium">Stok Awal</label>
                  <input
                    type="number"
                    min="0"
                    className="w-full mt-1 rounded-lg border px-3 py-2"
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">
                    Minimal Stok
                  </label>
                  <input
                    type="number"
                    min="0"
                    className="w-full mt-1 rounded-lg border px-3 py-2"
                    value={form.min_stock_limit}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        min_stock_limit: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={saving}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                {editingId ? "Simpan Perubahan" : "Simpan Produk"}
              </button>

              {message && (
                <p className="text-sm text-blue-700 bg-blue-50 border rounded p-2">
                  {message}
                </p>
              )}
            </form>
          </div>
        </div>

        {/* ================= TABLE ================= */}
        <div className="xl:col-span-2">
          <h3 className="text-lg font-semibold mb-3">Daftar Produk</h3>
          <div className="overflow-x-auto border rounded-lg">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left">Nama</th>
                  <th className="px-4 py-2 text-left">Kategori</th>
                  <th className="px-4 py-2 text-left">ID</th>
                  <th className="px-4 py-2 text-center">Stok</th>
                  <th className="px-4 py-2 text-center">Min</th>
                  <th className="px-4 py-2 text-right">Harga</th>
                  <th className="px-4 py-2 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-2">{p.name}</td>
                    <td className="px-4 py-2">
                      {p.category?.name || "-"}
                    </td>
                    <td className="px-4 py-2 font-semibold">
                      {p.sku}
                    </td>
                    <td className="px-4 py-2 text-center">
                      {p.stock}
                    </td>
                    <td className="px-4 py-2 text-center">
                      {p.min_stock_limit}
                    </td>
                    <td className="px-4 py-2 text-right">
                      Rp{" "}
                      {Number(p.selling_price || 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-2 text-right space-x-2">
                      <button
                        onClick={() => handleEdit(p)}
                        className="text-blue-600"
                      >
                        <Edit className="w-4 h-4 inline" /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="text-red-600"
                      >
                        <Trash2 className="w-4 h-4 inline" /> Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default ProductManagement;
