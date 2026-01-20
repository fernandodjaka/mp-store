import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  Home,
  Boxes,
  Tags,
  BarChart3,
  Bell,
  ArrowUpCircle,
  ArrowDownCircle,
  LogOut,
  ChevronLeft,
  CheckCircle,
  Users,
} from "lucide-react";

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(true);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const toggleSidebar = () => setIsOpen(!isOpen);

  const sidebarWidthClass = isOpen ? "w-64" : "w-20";
  const transitionClass = "transition-all duration-300 ease-in-out";
  const labelClass = isOpen
    ? "opacity-100 translate-x-0"
    : "opacity-0 translate-x-full absolute";

  const navItems = [
    { name: "Dashboard", icon: Home, path: "/dashboard" },

    // 🔐 ADMIN ONLY
    ...(user?.role === "admin"
      ? [{ name: "Data User", icon: Users, path: "/admin/users" }]
      : []),

    { name: "Kategori", icon: Tags, path: "/admin/categories" },
    { name: "Produk", icon: Boxes, path: "/admin/products" },
    { name: "Produk Tersedia", icon: CheckCircle, path: "/admin/available-products" },
    { name: "Stok Masuk", icon: ArrowDownCircle, path: "/admin/stock-in" },
    { name: "Stok Keluar", icon: ArrowUpCircle, path: "/admin/stock-out" },
    { name: "Analitik BI", icon: BarChart3, path: "/admin/analytics" },
    { name: "Notifikasi", icon: Bell, path: "/admin/notifications" },
  ];

  return (
    <div
      className={`${sidebarWidthClass} ${transitionClass} bg-gradient-to-b from-gray-900 via-slate-900 to-gray-950 text-white flex flex-col h-screen sticky top-0 shadow-2xl border-r border-slate-800/60 overflow-hidden`}
    >
      {/* HEADER */}
      <div
        className={`p-4 flex items-center ${
          isOpen ? "justify-between" : "justify-center"
        } border-b border-gray-800/60`}
      >
        {isOpen && (
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-2 py-1 rounded-md bg-blue-600/10 text-blue-300 text-[11px] font-semibold">
              PROTOM
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            </div>
            <h2 className="text-lg font-bold whitespace-nowrap">
              Inventory System
            </h2>
          </div>
        )}
        <button
          onClick={toggleSidebar}
          className={`p-2 rounded-full text-gray-400 hover:bg-gray-800 hover:text-white ${transitionClass} ${
            isOpen ? "" : "rotate-180"
          }`}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      </div>

      {/* MENU */}
      <nav className="flex-grow p-3 space-y-2 overflow-y-auto">
        <p
          className={`text-xs uppercase tracking-[0.2em] text-slate-500 ${
            isOpen ? "px-3" : "text-center"
          }`}
        >
          Menu
        </p>

        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `group flex items-center px-3 py-2.5 rounded-lg ${transitionClass}
              ${
                isActive
                  ? "bg-blue-600/90 text-white"
                  : "text-slate-200 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <item.icon
              className={`w-5 h-5 ${
                isOpen ? "mr-3" : "mx-auto"
              } transition-transform group-hover:scale-110`}
            />
            <span className={`${labelClass} ${isOpen ? "" : "hidden"}`}>
              {item.name}
            </span>
          </NavLink>
        ))}
      </nav>

      {/* FOOTER */}
      <div className="p-3 border-t border-gray-800/60 bg-gray-900/30">
        <button
          onClick={() => {
            logout();
            navigate("/login");
          }}
          className="w-full flex items-center px-3 py-2.5 rounded-lg text-red-400 bg-gray-800 hover:bg-red-600 hover:text-white transition"
        >
          <LogOut className={`w-5 h-5 ${isOpen ? "mr-3" : "mx-auto"}`} />
          <span className={`${labelClass} ${isOpen ? "" : "hidden"}`}>
            Logout
          </span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
