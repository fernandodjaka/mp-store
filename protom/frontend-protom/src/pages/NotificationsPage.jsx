import React, { useEffect, useState } from "react";
import { Bell, CheckCircle, RefreshCw } from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import { useAuth } from "../context/AuthContext";

const NotificationsPage = () => {
  const { api } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadNotifications = async () => {
    setLoading(true);
    setMessage("");
    try {
      const res = await api.get("/notifications/unread");
      setItems(res.data?.data || []);
    } catch (error) {
      setMessage("Gagal memuat notifikasi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const markAll = async () => {
    setMessage("");
    try {
      await api.post("/notifications/mark-all-read");
      setMessage("Semua notifikasi ditandai sudah dibaca.");
      loadNotifications();
    } catch (error) {
      setMessage("Gagal menandai notifikasi.");
    }
  };

  return (
    <AdminLayout
      title="Notifikasi Stok"
      subtitle="Data diambil dari tabel notifications (unread)"
      actions={
        <div className="flex items-center gap-2">
          <button
            onClick={loadNotifications}
            className="px-3 py-2 rounded-md border text-sm bg-white hover:bg-gray-50 flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" /> Muat ulang
          </button>
          <button
            onClick={markAll}
            className="px-3 py-2 rounded-md border text-sm bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-2"
          >
            <CheckCircle className="w-4 h-4" /> Tandai semua dibaca
          </button>
        </div>
      }
    >
      {message && <p className="mb-3 text-sm text-blue-700 bg-blue-50 border border-blue-200 rounded p-2">{message}</p>}
      <div className="space-y-3">
        {loading ? (
          <p className="text-gray-500">Memuat notifikasi...</p>
        ) : items.length === 0 ? (
          <p className="text-gray-500">Tidak ada notifikasi belum dibaca.</p>
        ) : (
          items.map((item) => (
            <div key={item.id} className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg bg-white shadow-sm">
              <div className="mt-1">
                <Bell className="w-5 h-5 text-amber-500" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-gray-800">{item.data?.product_name || "Produk"}</p>
                <p className="text-sm text-gray-700">{item.data?.message || "Notifikasi stok"}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Stok: {item.data?.current_stock} | Batas min: {item.data?.min_limit}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(item.created_at).toLocaleString()}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </AdminLayout>
  );
};

export default NotificationsPage;
