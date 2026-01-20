import React from "react";
import { User, Mail, ShieldCheck, LogOut } from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import { useAuth } from "../context/AuthContext";

const AccountSettingsPage = () => {
  const { user, logout } = useAuth();

  return (
    <AdminLayout
      title="Pengaturan Akun"
      subtitle="Profil admin, kredensial, dan sesi"
      actions={
        <button
          onClick={logout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition text-sm"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <User className="w-5 h-5 text-blue-600" />
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Profil</p>
              <h3 className="text-lg font-semibold text-gray-800">Data Admin</h3>
            </div>
          </div>
          <div className="space-y-3 text-sm text-gray-700">
            <div>
              <p className="text-gray-500 text-xs">Nama</p>
              <p className="font-semibold">{user?.name || "-"}</p>
            </div>
            <div className="border-t border-gray-100 pt-3">
              <p className="text-gray-500 text-xs">Email</p>
              <div className="flex items-center gap-2 font-semibold">
                <Mail className="w-4 h-4 text-gray-500" />
                <span>{user?.email || "-"}</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-4">
            Pengaturan detail (ubah nama/email/password) dapat ditambahkan ketika endpoint tersedia di backend.
          </p>
        </div>

        <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Sesi</p>
              <h3 className="text-lg font-semibold text-gray-800">Keamanan</h3>
            </div>
          </div>
          <ul className="space-y-2 text-sm text-gray-700 list-disc list-inside">
            <li>Autentikasi menggunakan Laravel Sanctum (Bearer token).</li>
            <li>Logout akan mencabut token dan membersihkan sesi lokal.</li>
            <li>Gunakan password Bcrypt di database (perhatikan log error sebelumnya).</li>
          </ul>
          <div className="mt-4">
            <button
              onClick={logout}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 transition text-sm"
            >
              <LogOut className="w-4 h-4" /> Logout sekarang
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AccountSettingsPage;
