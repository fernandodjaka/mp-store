import React from 'react';
import Sidebar from './sidebar';
import Header from './header';
import { useAuth } from '../context/AuthContext';

const AdminLayout = ({ title, subtitle, actions, children }) => {
  const { logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar onLogout={logout} />
      <div className="flex flex-col flex-1">
        <Header title={title} />
        <main className="flex-1 p-4 sm:p-8 space-y-6">
          {(title || subtitle || actions) && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                {title && <h1 className="text-2xl font-bold text-gray-900">{title}</h1>}
                {subtitle && <p className="text-gray-500">{subtitle}</p>}
              </div>
              {actions}
            </div>
          )}
          <div className="bg-white shadow rounded-xl p-4 sm:p-6">{children}</div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
