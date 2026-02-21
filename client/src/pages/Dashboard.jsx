import React from 'react';
import KPICard from '../components/KPICard';
import DataTable from '../components/DataTable';
import {
  dummyVehicles,
  dummyTrips,
  dummyDrivers,
  dummyFuelLogs,
  dummyMaintenance
} from '../data/dummyData';

// NOTE: These values are calculated from
// dummyData.js on every render.
// When backend is connected, replace all
// dummyData imports with API calls:
// GET /api/analytics/kpis
// Values will then persist in database.

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const canViewFinancialCards = user.role === 'manager' || user.role === 'financial';
  const vehicles = JSON.parse(localStorage.getItem('fleet_vehicles') || 'null') || dummyVehicles;
  const trips = JSON.parse(localStorage.getItem('fleet_trips') || 'null') || dummyTrips;
  const drivers = JSON.parse(localStorage.getItem('fleet_drivers') || 'null') || dummyDrivers;
  const fuelLogs = JSON.parse(localStorage.getItem('fleet_fuel') || 'null') || dummyFuelLogs;
  const maintenance = JSON.parse(localStorage.getItem('fleet_maintenance') || 'null') || dummyMaintenance;

  const welcomeMessages = {
    manager: '👔 Full fleet overview',
    dispatcher: '🚛 Trips and dispatch management',
    safety: '🛡️ Driver safety and compliance',
    financial: '💰 Financial performance tracking'
  };

  const activeFleet = vehicles.filter((v) => v.status === 'On Trip').length;
  const maintenanceAlerts = vehicles.filter((v) => v.status === 'In Shop').length;
  const utilizationRate = Math.round(
    (vehicles.filter((v) => v.status === 'On Trip').length / Math.max(vehicles.length, 1)) * 100
  );
  const pendingCargo = trips.filter((t) => t.status === 'Draft').length;
  const recentTrips = [...trips].sort((a, b) => b.id - a.id).slice(0, 5);

  const availableVehicles = vehicles.filter((v) => v.status === 'Available').length;
  const totalDrivers = drivers.length;
  const expiredLicenses = drivers.filter((d) => new Date(d.licenseExpiry) < new Date()).length;
  const totalFuelSpend = fuelLogs.reduce((sum, l) => sum + l.cost, 0);
  const operationalCost = totalFuelSpend + maintenance.reduce((sum, m) => sum + m.cost, 0);

  const columns = [
    { key: 'id', label: 'Trip ID' },
    { key: 'vehicle', label: 'Vehicle' },
    { key: 'driver', label: 'Driver' },
    { key: 'status', label: 'Status' },
    { key: 'origin', label: 'Origin' },
    { key: 'destination', label: 'Destination' },
    { key: 'createdAt', label: 'Created At' },
  ];

  return (
    <div className="p-8 bg-white">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-sm text-gray-500">{welcomeMessages[user.role] || 'Fleet overview'}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <KPICard title="Active Fleet" value={activeFleet} icon="🚛" />
        <KPICard title="Maintenance Alerts" value={maintenanceAlerts} icon="🔧" />
        <KPICard title="Utilization Rate" value={`${utilizationRate}%`} icon="📈" />
        <KPICard title="Pending Cargo" value={pendingCargo} icon="📦" />
      </div>

      {canViewFinancialCards && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-50 border rounded-lg px-4 py-3">
            <p className="text-xs text-gray-500">Total Fuel Spend</p>
            <p className="text-lg font-bold text-gray-800">₹{totalFuelSpend.toLocaleString('en-IN')}</p>
          </div>
          <div className="bg-gray-50 border rounded-lg px-4 py-3">
            <p className="text-xs text-gray-500">Operational Cost</p>
            <p className="text-lg font-bold text-gray-800">₹{operationalCost.toLocaleString('en-IN')}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-gray-50 border rounded-lg px-4 py-3">
          <p className="text-xs text-gray-500">Available Vehicles</p>
          <p className="text-lg font-bold text-gray-800">{availableVehicles}</p>
        </div>
        <div className="bg-gray-50 border rounded-lg px-4 py-3">
          <p className="text-xs text-gray-500">Total Drivers</p>
          <p className="text-lg font-bold text-gray-800">{totalDrivers}</p>
        </div>
        <div className="bg-gray-50 border rounded-lg px-4 py-3">
          <p className="text-xs text-gray-500">Expired Licenses</p>
          <p className={`text-lg font-bold ${expiredLicenses > 0 ? 'text-red-600' : 'text-gray-800'}`}>
            {expiredLicenses}
          </p>
        </div>
      </div>

      <DataTable columns={columns} data={recentTrips} emptyText="No recent trips." />
    </div>
  );
}
