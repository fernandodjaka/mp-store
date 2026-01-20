import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Boxes,
  Tags,
  ArrowDownCircle,
  ArrowUpCircle,
  BarChart3,
  Bell,
  Activity,
  AlertTriangle,
  BarChart2,
  CheckCircle,
} from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import { useAuth } from "../context/AuthContext";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  ArcElement,
  Tooltip,
  Legend
);

/* ================= QUICK LINKS ================= */
const quickLinks = [
  {
    title: "Kategori",
    description: "Kelola kategori produk",
    icon: Tags,
    color: "bg-amber-500/10 text-amber-600",
    path: "/admin/categories",
  },
  {
    title: "Produk",
    description: "CRUD data barang",
    icon: Boxes,
    color: "bg-blue-500/10 text-blue-600",
    path: "/admin/products",
  },
  {
    title: "Produk Tersedia",
    description: "Lihat semua stok",
    icon: CheckCircle,
    color: "bg-green-500/10 text-green-600",
    path: "/admin/available-products",
  },
  {
    title: "Stok Masuk",
    description: "Penerimaan dari supplier",
    icon: ArrowDownCircle,
    color: "bg-emerald-500/10 text-emerald-600",
    path: "/admin/stock-in",
  },
  {
    title: "Stok Keluar",
    description: "Penjualan/pemakaian stok",
    icon: ArrowUpCircle,
    color: "bg-red-500/10 text-red-600",
    path: "/admin/stock-out",
  },
  {
    title: "Analitik BI",
    description: "Grafik dan prediksi stok",
    icon: BarChart3,
    color: "bg-purple-500/10 text-purple-600",
    path: "/admin/analytics",
  },
  {
    title: "Notifikasi",
    description: "Peringatan stok menipis",
    icon: Bell,
    color: "bg-indigo-500/10 text-indigo-600",
    path: "/admin/notifications",
  },
];

/* ================= UI COMPONENTS ================= */
const StatCard = ({ title, value, icon: Icon, color, desc }) => (
  <div className="p-4 bg-white rounded-xl shadow-sm border border-gray-100 flex items-center gap-3 hover:-translate-y-0.5 hover:shadow-md transition">
    <div className={`p-3 rounded-full ${color}`}>
      <Icon className="w-5 h-5" />
    </div>
    <div>
      <p className="text-xs uppercase text-gray-500">{title}</p>
      <p className="text-xl font-semibold text-gray-900 leading-tight">
        {value}
      </p>
      {desc && <p className="text-xs text-gray-500">{desc}</p>}
    </div>
  </div>
);

const LinkCard = ({ title, description, Icon, color, path, navigate }) => (
  <div
    className="p-5 bg-white rounded-xl shadow hover:shadow-lg transition cursor-pointer border border-gray-100 hover:border-blue-500"
    onClick={() => navigate(path)}
  >
    <div className={`p-3 w-12 h-12 rounded-full mb-4 ${color}`}>
      <Icon className="w-6 h-6" />
    </div>
    <h3 className="text-lg font-semibold text-gray-800 mb-1">{title}</h3>
    <p className="text-sm text-gray-500">{description}</p>
  </div>
);

/* ================= DASHBOARD ================= */
const Dashboard = () => {
  const navigate = useNavigate();
  const { api } = useAuth();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [topSelling, setTopSelling] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadData = async () => {
    setLoading(true);
    setMessage("");
    try {
      const [prodRes, catRes, topRes, predRes] = await Promise.all([
        api.get("/products"),
        api.get("/categories"),
        api.get("/dashboard/top-selling"),
        api.get("/dashboard/stock-prediction"),
      ]);

      setProducts(prodRes.data?.data || []);
      setCategories(catRes.data?.data || []);
      setTopSelling(topRes.data?.data || []);
      setPredictions(predRes.data?.data || []);
    } catch (error) {
      setMessage("Gagal memuat data dashboard. Pastikan token masih aktif.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const lowStock = useMemo(
    () => products.filter((p) => (p.min_stock_limit ?? 0) >= (p.stock ?? 0)),
    [products]
  );

  const stockSummary = useMemo(() => {
    const totalStock = products.reduce(
      (sum, p) => sum + (Number(p.stock) || 0),
      0
    );
    return { totalStock };
  }, [products]);

  const barData = {
    labels: topSelling.map(
      (item) => item.product?.name || `Produk ${item.product_id}`
    ),
    datasets: [
      {
        label: "Qty Keluar",
        data: topSelling.map((item) => item.total_quantity_out),
        backgroundColor: "rgba(59, 130, 246, 0.7)",
        borderRadius: 8,
      },
    ],
  };

  const doughnutData = {
    labels: ["Aman", "Butuh Restock"],
    datasets: [
      {
        data: [
          predictions.filter((p) => p.action_needed === "Aman").length || 0,
          predictions.filter((p) => p.action_needed === "Segera Restock")
            .length || 0,
        ],
        backgroundColor: ["#10b981", "#ef4444"],
      },
    ],
  };

  return (
    <AdminLayout
      title="Dashboard"
      subtitle="Ringkasan cepat dan analisa stok"
      actions={
        <button
          onClick={loadData}
          className="px-4 py-2 rounded-lg border border-gray-200 text-sm bg-white hover:bg-gray-50"
        >
          Muat ulang
        </button>
      }
    >
      {message && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {message}
        </div>
      )}

      {/* STAT */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Total Produk"
          value={products.length}
          icon={Boxes}
          color="bg-blue-50 text-blue-600"
        />
        <StatCard
          title="Kategori"
          value={categories.length}
          icon={Tags}
          color="bg-amber-50 text-amber-600"
        />
        <StatCard
          title="Low Stock"
          value={lowStock.length}
          icon={AlertTriangle}
          color="bg-red-50 text-red-600"
          desc="<= min_stock_limit"
        />
        <StatCard
          title="Total Stok"
          value={stockSummary.totalStock}
          icon={Activity}
          color="bg-emerald-50 text-emerald-600"
          desc="Unit tersimpan"
        />
      </div>

      {/* QUICK LINKS */}
      <h3 className="text-lg font-semibold text-gray-800 mb-3">
        Akses Cepat
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {quickLinks.map((card, index) => (
          <LinkCard
            key={index}
            title={card.title}
            description={card.description}
            Icon={card.icon}
            color={card.color}
            path={card.path}
            navigate={navigate}
          />
        ))}
      </div>
    </AdminLayout>
  );
};

export default Dashboard;
