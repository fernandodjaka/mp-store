import React, { useEffect, useState } from "react";
import { Plus, Save, Edit, Trash2, Loader2 } from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import { useAuth } from "../context/AuthContext";

const CategoriesPage = () => {
  const { api } = useAuth();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: "" });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const loadCategories = async () => {
    setLoading(true);
    setMessage("");
    try {
      const res = await api.get("/categories");
      setCategories(res.data?.data || []);
    } catch (error) {
      setMessage("Gagal memuat kategori. Pastikan Anda sudah login.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setMessage("Nama kategori wajib diisi.");
      return;
    }
    setSaving(true);
    setMessage("");
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, form);
        setMessage("Kategori diperbarui.");
      } else {
        await api.post("/categories", form);
        setMessage("Kategori ditambahkan.");
      }
      setForm({ name: "" });
      setEditingId(null);
      loadCategories();
    } catch (error) {
      const backendMsg = error.response?.data?.message || "Gagal menyimpan kategori.";
      setMessage(backendMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (cat) => {
    setEditingId(cat.id);
    setForm({ name: cat.name });
    setMessage("");
  };

  const handleDelete = async (id) => {
    if (!confirm("Hapus kategori ini?")) return;
    setMessage("");
    try {
      await api.delete(`/categories/${id}`);
      setMessage("Kategori dihapus.");
      loadCategories();
    } catch (error) {
      const backendMsg = error.response?.data?.message || "Gagal menghapus kategori.";
      setMessage(backendMsg);
    }
  };

  return (
    <AdminLayout
      title="Kategori Produk"
      subtitle="Atur kategori untuk mempermudah klasifikasi produk"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-gray-50 rounded-lg p-4 border border-dashed border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              {editingId ? "Edit Kategori" : "Tambah Kategori"}
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Nama kategori harus unik sesuai validasi backend.
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nama Kategori
                </label>
                <input
                  type="text"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  placeholder="cth: Liquid, Device, Aksesoris"
                  value={form.name}
                  onChange={(e) => setForm({ name: e.target.value })}
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {editingId ? "Simpan Perubahan" : "Tambah Kategori"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => { setEditingId(null); setForm({ name: "" }); }}
                  className="w-full text-sm text-gray-600 hover:text-gray-900 underline"
                >
                  Batal edit
                </button>
              )}
            </form>
            {message && <p className="mt-3 text-sm text-blue-700 bg-blue-50 border border-blue-200 rounded p-2">{message}</p>}
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-gray-800">Daftar Kategori</h3>
            <button
              onClick={() => { setEditingId(null); setForm({ name: "" }); }}
              className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800"
            >
              <Plus className="w-4 h-4" /> Kategori Baru
            </button>
          </div>
          <div className="overflow-x-auto border border-gray-200 rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Nama
                  </th>
                  <th className="px-4 py-2 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="2" className="px-4 py-6 text-center text-gray-500">
                      Memuat kategori...
                    </td>
                  </tr>
                ) : categories.length === 0 ? (
                  <tr>
                    <td colSpan="2" className="px-4 py-6 text-center text-gray-500">
                      Belum ada kategori.
                    </td>
                  </tr>
                ) : (
                  categories.map((cat) => (
                    <tr key={cat.id}>
                      <td className="px-4 py-3 text-sm font-medium text-gray-800">{cat.name}</td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          onClick={() => handleEdit(cat)}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-md text-blue-600 hover:bg-blue-50"
                        >
                          <Edit className="w-4 h-4" /> Edit
                        </button>
                        <button
                          onClick={() => handleDelete(cat.id)}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-md text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" /> Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default CategoriesPage;
