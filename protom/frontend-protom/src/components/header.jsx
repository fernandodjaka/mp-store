import React, { useEffect, useRef, useState } from 'react';
import { Bell, UserCircle2, LogOut, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Header = ({ title }) => {
  const navigate = useNavigate();
  const { user, api, logout } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [openProfile, setOpenProfile] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    let ignore = false;
    const fetchUnread = async () => {
      try {
        const res = await api.get('/notifications/unread');
        if (!ignore) {
          setUnreadCount(res.data?.data?.length || 0);
        }
      } catch (error) {
        if (!ignore) setUnreadCount(0);
      }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 60000);
    return () => {
      ignore = true;
      clearInterval(interval);
    };
  }, [api]);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpenProfile(false);
      }
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  return (
    <header className="bg-white shadow-sm py-4 px-6 flex items-center justify-between border-b border-gray-100">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
          INV
        </div>
        <div>
          <p className="text-sm text-gray-500">Inventory BI Suite</p>
          <span className="text-2xl font-bold text-gray-800">{title || 'Dashboard'}</span>
        </div>
      </div>

      <div className="flex items-center space-x-6">
        <button
          onClick={() => navigate('/admin/notifications')}
          className="relative cursor-pointer text-gray-600 hover:text-blue-600 transition-colors duration-200"
          aria-label="Buka notifikasi"
        >
          <Bell className="w-6 h-6" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full min-w-4 h-4 px-1 flex items-center justify-center rounded-full">
              {unreadCount}
            </span>
          )}
        </button>

        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setOpenProfile(!openProfile)}
            className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-colors duration-200"
          >
            <UserCircle2 className="w-8 h-8" />
            <div className="hidden sm:block text-left">
              <p className="text-xs text-gray-500">Masuk sebagai</p>
              <p className="font-semibold leading-tight">{user?.name || 'Pengguna'}</p>
            </div>
          </button>
          {openProfile && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-100 rounded-lg shadow-lg z-30">
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-semibold text-gray-800">{user?.name || 'Pengguna'}</p>
                <p className="text-xs text-gray-500 truncate">{user?.email || '-'}</p>
              </div>
              <button
                onClick={() => { setOpenProfile(false); navigate('/admin/account'); }}
                className="w-full flex items-center gap-2 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 text-left"
              >
                <Settings className="w-4 h-4" /> Pengaturan Akun
              </button>
              <button
                onClick={() => { setOpenProfile(false); logout(); navigate('/login'); }}
                className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-600 hover:bg-red-50 text-left"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
