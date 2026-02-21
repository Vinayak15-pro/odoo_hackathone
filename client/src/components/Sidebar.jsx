import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: '🏠', roles: ['manager', 'dispatcher', 'safety', 'financial'] },
  { path: '/vehicles', label: 'Vehicle Registry', icon: '🚛', roles: ['manager', 'dispatcher'] },
  { path: '/trips', label: 'Trip Dispatcher', icon: '🗺️', roles: ['manager', 'dispatcher'] },
  { path: '/maintenance', label: 'Maintenance', icon: '🔧', roles: ['manager', 'safety'] },
  { path: '/expenses', label: 'Expenses & Fuel', icon: '⛽', roles: ['manager', 'financial'] },
  { path: '/drivers', label: 'Driver Profiles', icon: '👤', roles: ['manager', 'safety'] },
  { path: '/analytics', label: 'Analytics', icon: '📊', roles: ['manager', 'financial'] },
];

export default function Sidebar() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const location = useLocation();
  const visibleItems = navItems.filter((item) => item.roles.includes(user.role));

  return (
    <aside className="relative bg-[#1e2a3a] text-white flex flex-col w-52 min-h-screen p-3 pb-28">
      <div className="flex items-center gap-2 mb-6 text-base font-bold">
        <span className="text-xl">🚚</span> FleetFlow
      </div>

      <nav className="flex-1">
        {visibleItems.map((item) => {
          const isActive = location.pathname === item.path || location.pathname.startsWith(item.path);
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`flex items-center gap-2 px-3 py-2 my-1 rounded-lg transition font-medium text-xs ${
                isActive ? 'bg-[#3b82f6] text-white shadow-md' : 'hover:bg-[#24344d] text-white'
              }`}
            >
              <span className="text-sm">{item.icon}</span> {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-gray-700 bg-[#1e2a3a]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
            {user.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <p className="text-sm font-semibold text-white">{user.name || 'User'}</p>
            <p className="text-xs text-gray-400 capitalize">{user.role || 'guest'}</p>
          </div>
        </div>
        <button
          onClick={() => {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
          }}
          className="mt-3 w-full text-xs text-gray-400 hover:text-red-400 transition text-left flex items-center gap-2"
        >
          🚪 Sign Out
        </button>
      </div>
    </aside>
  );
}
