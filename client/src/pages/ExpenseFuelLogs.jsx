import React, { useEffect, useState, useMemo } from 'react';
import { dummyFuelLogs, dummyVehicles, dummyMaintenance, dummyTrips } from '../data/dummyData';
import toast from 'react-hot-toast';

function formatDate(date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-IN');
}

export default function ExpenseFuelLogs() {
  const [fuelLogs, setFuelLogs] = useState(() => {
    return JSON.parse(localStorage.getItem('fleet_fuel') || 'null') || dummyFuelLogs;
  });
  const [vehicles, setVehicles] = useState(() => {
    return JSON.parse(localStorage.getItem('fleet_vehicles') || 'null') || dummyVehicles;
  });
  const [maintenanceLogs] = useState(() => {
    return JSON.parse(localStorage.getItem('fleet_maintenance') || 'null') || dummyMaintenance;
  });
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    vehicleId: '',
    tripId: '',
    liters: '',
    cost: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('all');

  useEffect(() => {
    localStorage.setItem('fleet_fuel', JSON.stringify(fuelLogs));
  }, [fuelLogs]);

  // Get completed trips for modal
  const completedTrips = useMemo(() => {
    const tripData = JSON.parse(localStorage.getItem('fleet_trips') || 'null') || dummyTrips;
    return tripData.filter(t => t.status === 'Completed');
  }, []);

  // Unique vehicle names for filter
  const vehicleNames = useMemo(() => {
    const names = Array.from(new Set(fuelLogs.map(l => l.vehicle)));
    return names;
  }, [fuelLogs]);

  // Filtered logs
  const filteredLogs = useMemo(() => {
    return fuelLogs
      .filter(log => {
        const matchSearch =
          log.vehicle.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (log.trip || '').toLowerCase().includes(searchTerm.toLowerCase());
        const matchVehicle = !vehicleFilter || log.vehicle === vehicleFilter;
        const matchDate = (() => {
          if (dateFilter === 'all') return true;
          const logDate = new Date(log.date);
          const now = new Date();
          if (dateFilter === 'week') {
            const weekAgo = new Date();
            weekAgo.setDate(now.getDate() - 7);
            return logDate >= weekAgo;
          }
          if (dateFilter === 'month') {
            return logDate.getMonth() === now.getMonth() && logDate.getFullYear() === now.getFullYear();
          }
          return true;
        })();
        return matchSearch && matchVehicle && matchDate;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [fuelLogs, searchTerm, vehicleFilter, dateFilter]);

  // Summary cards
  const totalFuelCost = useMemo(() => fuelLogs.reduce((sum, l) => sum + l.cost, 0), [fuelLogs]);
  const totalLiters = useMemo(() => fuelLogs.reduce((sum, l) => sum + l.liters, 0), [fuelLogs]);
  const totalMaintenance = useMemo(() => maintenanceLogs.reduce((sum, l) => sum + l.cost, 0), [maintenanceLogs]);
  const totalOperational = totalFuelCost + totalMaintenance;

  // Per vehicle cost summary
  const costSummary = useMemo(() => {
    return vehicles.map(vehicle => {
      const fuel = fuelLogs.filter(l => l.vehicleId === vehicle.id);
      const maintenance = maintenanceLogs.filter(l => l.vehicleId === vehicle.id);
      const totalFuel = fuel.reduce((sum, l) => sum + l.cost, 0);
      const totalMaint = maintenance.reduce((sum, l) => sum + l.cost, 0);
      const totalLiters = fuel.reduce((sum, l) => sum + l.liters, 0);
      const avgCostL = totalLiters ? totalFuel / totalLiters : 0;
      return {
        vehicle: vehicle.name,
        status: vehicle.status,
        totalFuel,
        totalMaint,
        totalOperational: totalFuel + totalMaint,
        totalLiters,
        avgCostL,
      };
    }).filter(v => v.totalFuel > 0 || v.totalMaint > 0)
      .sort((a, b) => b.totalOperational - a.totalOperational);
  }, [vehicles, fuelLogs, maintenanceLogs]);

  // Grand total row
  const grandTotal = useMemo(() => {
    const totalFuel = costSummary.reduce((sum, v) => sum + v.totalFuel, 0);
    const totalMaint = costSummary.reduce((sum, v) => sum + v.totalMaint, 0);
    const totalOperational = costSummary.reduce((sum, v) => sum + v.totalOperational, 0);
    const totalLiters = costSummary.reduce((sum, v) => sum + v.totalLiters, 0);
    const avgCostL = totalLiters ? totalFuel / totalLiters : 0;
    return { totalFuel, totalMaint, totalOperational, totalLiters, avgCostL };
  }, [costSummary]);

  // Clear all filters
  function clearFilters() {
    setSearchTerm('');
    setVehicleFilter('');
    setDateFilter('all');
  }

  // Handle delete
  function handleDelete(logId) {
    setFuelLogs(prev => prev.filter(log => log.id !== logId));
    setDeleteConfirm(null);
    // TODO: Replace with API call
    toast.error('Log deleted');
  }

  // Handle add expense
  function handleSubmit(e) {
    e.preventDefault();
    const today = new Date().toISOString().split('T')[0];
    const vehicle = vehicles.find(v => v.id === parseInt(formData.vehicleId));
    const trip = completedTrips.find(t => t.id === parseInt(formData.tripId));
    const newLog = {
      id: fuelLogs.length ? Math.max(...fuelLogs.map(l => l.id)) + 1 : 1,
      vehicleId: parseInt(formData.vehicleId),
      vehicle: vehicle?.name,
      tripId: trip ? trip.id : null,
      trip: trip ? `Trip #${trip.id} — ${trip.origin}→${trip.destination}` : 'No trip linked',
      liters: parseFloat(formData.liters),
      cost: parseFloat(formData.cost),
      date: formData.date,
    };
    setFuelLogs(prev => [newLog, ...prev]);
    // TODO: Replace with API call
    toast.success('Expense log saved!');
    setShowModal(false);
    setFormData({ vehicleId: '', tripId: '', liters: '', cost: '', date: today });
  }

  // UI
  return (
    <main className="p-8 bg-white">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold">Expense & Fuel Logging</h1>
            <button onClick={() => setShowModal(true)} className="bg-primary text-white px-4 py-2 rounded font-semibold hover:bg-blue-700 transition">+ Add Expense</button>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            <SummaryCard label="Total Fuel Cost" value={`₹${totalFuelCost.toLocaleString('en-IN')}`} color="red" icon="⛽" />
            <SummaryCard label="Total Liters" value={`${totalLiters.toLocaleString('en-IN')} L`} color="blue" icon="🧪" />
            <SummaryCard label="Total Operational Cost" value={`₹${totalOperational.toLocaleString('en-IN')}`} color="orange" icon="💸" subtitle="Fuel + Maintenance combined" />
          </div>

          {/* Filter & Search Bar */}
          <div className="flex flex-col md:flex-row gap-3 items-center mb-6">
            <div className="relative flex-1 w-full">
              <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
              <input
                className="pl-9 pr-3 py-2 border rounded w-full text-sm"
                placeholder="Search by vehicle or trip..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
            <select className="border rounded px-3 py-2 text-sm" value={vehicleFilter} onChange={e => setVehicleFilter(e.target.value)}>
              <option value="">All Vehicles</option>
              {vehicleNames.map(name => <option key={name}>{name}</option>)}
            </select>
            <select className="border rounded px-3 py-2 text-sm" value={dateFilter} onChange={e => setDateFilter(e.target.value)}>
              <option value="all">All Time</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
            {(searchTerm || vehicleFilter || dateFilter !== 'all') && (
              <button onClick={clearFilters} className="text-blue-500 underline text-sm ml-2">Clear Filters</button>
            )}
          </div>

          {/* Main Table or Empty State */}
          {filteredLogs.length === 0 ? (
            (!searchTerm && !vehicleFilter && dateFilter === 'all') ? (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">⛽</div>
                <h3 className="text-lg font-semibold text-gray-600">No fuel logs yet</h3>
                <p className="text-gray-400 text-sm mt-1">Start tracking fuel expenses for your fleet</p>
                <button onClick={() => setShowModal(true)} className="mt-4 bg-blue-500 text-white px-4 py-2 rounded-lg">+ Add First Expense</button>
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="text-4xl mb-3">🔍</div>
                <p className="text-gray-500">No logs match your search</p>
                <button onClick={clearFilters} className="mt-3 text-blue-500 underline text-sm">Clear Filters</button>
              </div>
            )
          ) : (
            <div className="overflow-x-auto rounded shadow mb-8">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">ID</th>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Vehicle</th>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Linked Trip</th>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Liters</th>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Cost (₹)</th>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Cost/L (₹/L)</th>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Date</th>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map((log, index) => (
                    <tr key={log.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="px-4 py-2 text-sm text-gray-700">#{log.id}</td>
                      <td className="px-4 py-2 text-sm text-gray-700">{log.vehicle}</td>
                      <td className="px-4 py-2 text-sm text-gray-700">{log.trip && log.trip !== 'No trip linked' ? log.trip : <span className="text-gray-300">—</span>}</td>
                      <td className="px-4 py-2 text-sm text-gray-700">{log.liters}</td>
                      <td className="px-4 py-2 font-semibold text-red-600 text-sm">₹{log.cost.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-2 text-sm text-gray-700">₹{(log.liters ? (log.cost / log.liters).toFixed(2) : '—')}</td>
                      <td className="px-4 py-2 text-sm">{formatDate(log.date)}</td>
                      <td className="px-4 py-2 text-sm">
                        {deleteConfirm === log.id ? (
                          <div className="flex gap-2 items-center">
                            <span className="text-xs text-red-600">Delete this log?</span>
                            <button onClick={() => handleDelete(log.id)} className="text-xs bg-red-500 text-white px-2 py-1 rounded">Yes</button>
                            <button onClick={() => setDeleteConfirm(null)} className="text-xs bg-gray-300 px-2 py-1 rounded">Cancel</button>
                          </div>
                        ) : (
                          <button onClick={() => setDeleteConfirm(log.id)} className="text-red-400 hover:text-red-600">🗑</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Add Expense Modal */}
          {showModal && (
            <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Fuel / Expense Log">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Select Vehicle</label>
                  <select
                    name="vehicleId"
                    className="w-full border rounded px-3 py-2"
                    required
                    value={formData.vehicleId}
                    onChange={e => setFormData(f => ({ ...f, vehicleId: e.target.value }))}
                  >
                    <option value="">Select Vehicle</option>
                    {vehicles.map(v => (
                      <option key={v.id} value={v.id}>{v.name} — {v.type}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Link to Trip (optional)</label>
                  <select
                    name="tripId"
                    className="w-full border rounded px-3 py-2"
                    value={formData.tripId}
                    onChange={e => setFormData(f => ({ ...f, tripId: e.target.value }))}
                  >
                    <option value="">No trip linked</option>
                    {completedTrips.map(t => (
                      <option key={t.id} value={t.id}>{`Trip #${t.id} — ${t.origin}→${t.destination}`}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Liters Filled</label>
                  <input
                    type="number"
                    name="liters"
                    min="0"
                    required
                    placeholder="Enter liters filled"
                    className="w-full border rounded px-3 py-2"
                    value={formData.liters}
                    onChange={e => setFormData(f => ({ ...f, liters: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Total Cost (₹)</label>
                  <input
                    type="number"
                    name="cost"
                    min="0"
                    required
                    placeholder="Enter total fuel cost"
                    className="w-full border rounded px-3 py-2"
                    value={formData.cost}
                    onChange={e => setFormData(f => ({ ...f, cost: e.target.value }))}
                  />
                </div>
                <div className="text-xs text-gray-500 mb-2">
                  Cost per Liter: {formData.liters && formData.cost ? `₹${(parseFloat(formData.cost) / parseFloat(formData.liters)).toFixed(2)}` : '—'}
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Date</label>
                  <input
                    type="date"
                    name="date"
                    required
                    className="w-full border rounded px-3 py-2"
                    value={formData.date}
                    onChange={e => setFormData(f => ({ ...f, date: e.target.value }))}
                  />
                </div>
                <button
                  type="submit"
                  disabled={!formData.vehicleId || !formData.liters || !formData.cost || !formData.date}
                  className="w-full bg-green-500 text-white py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Save Expense Log
                </button>
              </form>
            </Modal>
          )}

          {/* Per Vehicle Cost Summary */}
          <div className="mt-12">
            <h2 className="text-lg font-bold mb-1">Operational Cost Summary by Vehicle</h2>
            <div className="text-sm text-gray-400 mb-3">Fuel + Maintenance grouped by vehicle</div>
            <div className="overflow-x-auto rounded shadow">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Vehicle</th>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Total Fuel (₹)</th>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Total Maintenance (₹)</th>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Total Operational Cost (₹)</th>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Total Liters</th>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Avg Cost/L</th>
                  </tr>
                </thead>
                <tbody>
                  {costSummary.map(v => (
                    <tr key={v.vehicle} className={v.status === 'In Shop' ? 'bg-yellow-50 border-l-4 border-yellow-400' : 'bg-white'} style={v.status === 'In Shop' ? { borderLeft: '4px solid #facc15' } : {}}>
                      <td className="px-4 py-2 text-sm font-medium text-gray-700">{v.vehicle}</td>
                      <td className="px-4 py-2 text-sm font-semibold text-red-600">₹{v.totalFuel.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-2 text-sm font-semibold text-blue-600">₹{v.totalMaint.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-2 text-sm font-semibold text-orange-600">₹{v.totalOperational.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-2 text-sm">{v.totalLiters.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-2 text-sm">{v.avgCostL ? `₹${v.avgCostL.toFixed(2)}` : '—'}</td>
                    </tr>
                  ))}
                  <tr className="bg-gray-100 font-bold">
                    <td className="px-4 py-2">Grand Total</td>
                    <td className="px-4 py-2">₹{grandTotal.totalFuel.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-2">₹{grandTotal.totalMaint.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-2">₹{grandTotal.totalOperational.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-2">{grandTotal.totalLiters.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-2">{grandTotal.avgCostL ? `₹${grandTotal.avgCostL.toFixed(2)}` : '—'}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
    </main>
  );
}

function SummaryCard({ label, value, color, icon, subtitle }) {
  const borderColor = {
    red: '#ef4444',
    blue: '#3b82f6',
    orange: '#f59e42',
  }[color] || '#e5e7eb';
  return (
    <div className="flex items-center bg-white rounded-xl shadow-sm border-l-4 pl-4 pr-6 py-4" style={{ borderLeftColor: borderColor }}>
      <span className="text-3xl mr-4" aria-label={label}>{icon}</span>
      <div>
        <div className="text-2xl font-bold text-gray-800">{value}</div>
        <div className="text-sm text-gray-500">{label}</div>
        {subtitle && <div className="text-xs text-gray-400 mt-1">{subtitle}</div>}
      </div>
    </div>
  );
}

function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" tabIndex={-1} aria-modal="true" role="dialog">
      <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md relative">
        <button aria-label="Close" className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl" onClick={onClose}>&times;</button>
        <h2 className="text-xl font-bold mb-4">{title}</h2>
        {children}
      </div>
    </div>
  );
}
