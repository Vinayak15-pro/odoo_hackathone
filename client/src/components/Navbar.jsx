import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const getPageTitle = (pathname) => {
  if (pathname === '/dashboard') return 'Dashboard';
  if (pathname === '/vehicles') return 'Vehicle Registry';
  if (pathname === '/drivers') return 'Driver Profiles';
  if (pathname === '/trips') return 'Trip Dispatcher';
  if (pathname === '/maintenance') return 'Maintenance Logs';
  if (pathname === '/expenses') return 'Expense & Fuel Logs';
  if (pathname === '/analytics') return 'Analytics';
  if (pathname === '/login') return 'Login';
  if (pathname.startsWith('/vehicles/')) return 'Vehicle Details';
  if (pathname.startsWith('/drivers/')) return 'Driver Details';
  if (pathname.startsWith('/trips/')) return 'Trip Details';
  return 'FleetFlow';
};

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const title = getPageTitle(location.pathname);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <header className="flex items-center justify-between bg-white shadow-sm px-8 py-4 border-b">
      <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
      <div className="flex items-center gap-3">
        <div className="text-right">
          <p className="text-sm font-semibold text-gray-800">{user.name || 'User'}</p>
          <p className="text-xs text-gray-500 capitalize">{user.role || 'guest'}</p>
        </div>
        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
          {user.name?.[0]?.toUpperCase() || 'U'}
        </div>
        <button
          onClick={handleLogout}
          className="text-gray-400 hover:text-red-500 transition text-sm"
          title="Logout"
        >
          🚪 Logout
        </button>
      </div>
    </header>
  );
}
