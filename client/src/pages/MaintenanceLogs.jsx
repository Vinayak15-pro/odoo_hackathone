import React, { useEffect, useState, useMemo } from 'react';
import { dummyMaintenance, dummyVehicles } from '../data/dummyData';
import toast from 'react-hot-toast';

function formatDate(date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-IN');
}

const SERVICE_TYPES = [
  'Oil Change',
  'Tire Change',
  'Engine Repair',
  'Brake Service',
  'Battery Replacement',
  'General Inspection',
  'AC Service',
  'Other',
];

export default function MaintenanceLogs() {
  const [maintenanceLogs, setMaintenanceLogs] = useState(() => {
    return JSON.parse(localStorage.getItem('fleet_maintenance') || 'null') || dummyMaintenance;
  });
  const [vehicles, setVehicles] = useState(() => {
    return JSON.parse(localStorage.getItem('fleet_vehicles') || 'null') || dummyVehicles;
  });
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    vehicleId: '',
    serviceType: '',
    cost: '',
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });
  const [noteCount, setNoteCount] = useState(0);
  const [viewingNotes, setViewingNotes] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('all');

  useEffect(() => {
    localStorage.setItem('fleet_maintenance', JSON.stringify(maintenanceLogs));
  }, [maintenanceLogs]);

  useEffect(() => {
    localStorage.setItem('fleet_vehicles', JSON.stringify(vehicles));
  }, [vehicles]);

  // Stats bar
  const stats = useMemo(() => [
    {
      label: 'Total Services',
      value: maintenanceLogs.length,
      icon: '🔧',
      color: 'blue'
    },
    {
      label: 'Total Cost',
      value: '₹' + maintenanceLogs.reduce((sum, log) => sum + log.cost, 0).toLocaleString('en-IN'),
      icon: '💰',
      color: 'red'
    },
    {
      label: 'Vehicles In Shop',
      value: vehicles.filter(v => v.status === 'In Shop').length,
      icon: '🚗',
      color: 'orange'
    },
    {
      label: 'This Month',
      value: maintenanceLogs.filter(log => {
        const logDate = new Date(log.date);
        const now = new Date();
        return logDate.getMonth() === now.getMonth() && logDate.getFullYear() === now.getFullYear();
      }).length,
      icon: '📅',
      color: 'green'
    }
  ], [maintenanceLogs, vehicles]);

  // Unique vehicle names for filter
  const vehicleNames = useMemo(() => {
    const names = Array.from(new Set(maintenanceLogs.map(l => l.vehicle)));
    return names;
  }, [maintenanceLogs]);

  // Filtered logs
  const filteredLogs = useMemo(() => {
    return maintenanceLogs
      .filter(log => {
        const matchSearch =
          log.vehicle.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.serviceType.toLowerCase().includes(searchTerm.toLowerCase());
        const matchType = !typeFilter || log.serviceType === typeFilter;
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
        return matchSearch && matchType && matchVehicle && matchDate;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [maintenanceLogs, searchTerm, typeFilter, vehicleFilter, dateFilter]);

  // Cost summary by vehicle
  const costSummary = useMemo(() => {
    return vehicles.map(vehicle => {
      const vehicleLogs = maintenanceLogs.filter(l => l.vehicleId === vehicle.id);
      return {
        vehicle: vehicle.name,
        status: vehicle.status,
        totalServices: vehicleLogs.length,
        totalCost: vehicleLogs.reduce((sum, l) => sum + l.cost, 0),
        lastService: vehicleLogs.length > 0 ? vehicleLogs.sort((a, b) => new Date(b.date) - new Date(a.date))[0].date : null
      };
    }).filter(v => v.totalServices > 0).sort((a, b) => b.totalCost - a.totalCost);
  }, [vehicles, maintenanceLogs]);

  // Clear all filters
  function clearFilters() {
    setSearchTerm('');
    setTypeFilter('');
    setVehicleFilter('');
    setDateFilter('all');
  }

  // Handle delete
  function handleDelete(logId) {
    setMaintenanceLogs(prev => prev.filter(log => log.id !== logId));
    setDeleteConfirm(null);
    // TODO: Replace with API call
    // await api.delete(`/maintenance/${logId}`)
    // NOTE: Vehicle status NOT changed back to Available
    // TODO: Admin manually releases vehicle via Vehicle Registry page
    toast.error('Log deleted');
  }

  // Handle new service submit
  function handleSubmit(e) {
    e.preventDefault();
    const today = new Date().toISOString().split('T')[0];
    const newLog = {
      id: maintenanceLogs.length ? Math.max(...maintenanceLogs.map(l => l.id)) + 1 : 1,
      vehicleId: parseInt(formData.vehicleId),
      vehicle: vehicles.find(v => v.id === parseInt(formData.vehicleId))?.name,
      serviceType: formData.serviceType,
      cost: parseFloat(formData.cost),
      date: formData.date,
      notes: formData.notes
    };
    setMaintenanceLogs(prev => [newLog, ...prev]);
    // AUTO SET VEHICLE TO IN SHOP
    setVehicles(prev => prev.map(v =>
      v.id === parseInt(formData.vehicleId)
        ? { ...v, status: 'In Shop' }
        : v
    ));
    const fleetVehicles = JSON.parse(localStorage.getItem('fleet_vehicles') || '[]');
    const updatedVehicles = fleetVehicles.map(v =>
      v.id === parseInt(formData.vehicleId)
        ? { ...v, status: 'In Shop' }
        : v
    );
    localStorage.setItem('fleet_vehicles', JSON.stringify(updatedVehicles));
    // TODO: Replace with API call
    // await api.post('/maintenance', newLog)
    // await api.patch(`/vehicles/${id}/status`, { status: 'In Shop' })
    toast.success('Service log created!');
    setTimeout(() => {
      toast('🔧 ' + newLog.vehicle + ' marked as In Shop automatically', {
        icon: '⚠️',
        style: { background: '#fef3c7' }
      });
    }, 600);
    setShowModal(false);
    setFormData({ vehicleId: '', serviceType: '', cost: '', date: today, notes: '' });
    setNoteCount(0);
  }

  // UI
  return (
    <main className="p-8 bg-white">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold">Maintenance & Service Logs</h1>
            <button onClick={() => setShowModal(true)} className="bg-primary text-white px-4 py-2 rounded font-semibold hover:bg-blue-700 transition">+ New Service</button>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {stats.map(stat => (
              <div key={stat.label} className={`flex items-center bg-white rounded-xl shadow-sm border-l-4 pl-4 pr-6 py-4 border-${stat.color}-500`} style={{ borderLeftColor: getColor(stat.color) }}>
                <span className={`text-3xl mr-4`} aria-label={stat.label}>{stat.icon}</span>
                <div>
                  <div className="text-2xl font-bold text-gray-800">{stat.value}</div>
                  <div className="text-sm text-gray-500">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Filter & Search Bar */}
          <div className="flex flex-col md:flex-row gap-3 items-center mb-6">
            <div className="relative flex-1 w-full">
              <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
              <input
                className="pl-9 pr-3 py-2 border rounded w-full text-sm"
                placeholder="Search by vehicle or service type..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
            <select className="border rounded px-3 py-2 text-sm" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
              <option value="">All Types</option>
              {SERVICE_TYPES.map(type => <option key={type}>{type}</option>)}
            </select>
            <select className="border rounded px-3 py-2 text-sm" value={vehicleFilter} onChange={e => setVehicleFilter(e.target.value)}>
              <option value="">All Vehicles</option>
              {vehicleNames.map(name => <option key={name}>{name}</option>)}
            </select>
            <select className="border rounded px-3 py-2 text-sm" value={dateFilter} onChange={e => setDateFilter(e.target.value)}>
              <option value="all">All Time</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
          </div>

          {/* Main Table or Empty State */}
          {filteredLogs.length === 0 ? (
            (!searchTerm && !typeFilter && !vehicleFilter && dateFilter === 'all') ? (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">🔧</div>
                <h3 className="text-lg font-semibold text-gray-600">No maintenance logs yet</h3>
                <p className="text-gray-400 text-sm mt-1">Log a service to keep your fleet healthy</p>
                <button onClick={() => setShowModal(true)} className="mt-4 bg-blue-500 text-white px-4 py-2 rounded-lg">+ Log First Service</button>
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
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Log ID</th>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Vehicle</th>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Service Type</th>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Cost (₹)</th>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Date</th>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Notes</th>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map((log, index) => (
                    <tr key={log.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="px-4 py-2 text-sm text-gray-700">#{log.id}</td>
                      <td className="px-4 py-2 text-sm text-gray-700">
                        <div className="font-medium">{log.vehicle}</div>
                        <div className="text-xs text-gray-400">ID: {log.vehicleId}</div>
                      </td>
                      <td className="px-4 py-2">
                        <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs">{log.serviceType}</span>
                      </td>
                      <td className="px-4 py-2 font-semibold text-red-600 text-sm">₹{log.cost.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-2 text-sm">{formatDate(log.date)}</td>
                      <td className="px-4 py-2 text-sm">
                        {log.notes ? (
                          <button onClick={() => setViewingNotes(log)} className="text-blue-500 hover:underline text-xs flex items-center gap-1">👁 View Notes</button>
                        ) : (
                          <span className="text-gray-300 text-xs">—</span>
                        )}
                      </td>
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

          {/* Notes View Modal */}
          {viewingNotes && (
            <Modal isOpen={!!viewingNotes} onClose={() => setViewingNotes(null)} title="Service Notes">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-700">{viewingNotes.notes}</p>
              </div>
              <div className="mt-4 text-xs text-gray-400">
                {viewingNotes.vehicle} — {viewingNotes.serviceType} — {formatDate(viewingNotes.date)}
              </div>
            </Modal>
          )}

          {/* New Service Modal */}
          {showModal && (
            <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Log New Service">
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
                      <option key={v.id} value={v.id}>{v.name} — Currently: {v.status}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Service Type</label>
                  <select
                    name="serviceType"
                    className="w-full border rounded px-3 py-2"
                    required
                    value={formData.serviceType}
                    onChange={e => setFormData(f => ({ ...f, serviceType: e.target.value }))}
                  >
                    <option value="">Select Service Type</option>
                    {SERVICE_TYPES.map(type => <option key={type}>{type}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Cost (₹)</label>
                  <input
                    type="number"
                    name="cost"
                    min="0"
                    required
                    placeholder="Enter service cost in ₹"
                    className="w-full border rounded px-3 py-2"
                    value={formData.cost}
                    onChange={e => setFormData(f => ({ ...f, cost: e.target.value }))}
                  />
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
                <div>
                  <label className="block text-sm font-semibold mb-1">Notes</label>
                  <textarea
                    name="notes"
                    maxLength={200}
                    placeholder="Any additional notes..."
                    className="w-full border rounded px-3 py-2"
                    value={formData.notes}
                    onChange={e => {
                      setFormData(f => ({ ...f, notes: e.target.value }));
                      setNoteCount(e.target.value.length);
                    }}
                  />
                  <div className="text-xs text-right text-gray-400">{noteCount}/200</div>
                </div>
                <button
                  type="submit"
                  disabled={!formData.vehicleId || !formData.serviceType || !formData.cost || !formData.date}
                  className="w-full bg-green-500 text-white py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Create Service Log
                </button>
              </form>
            </Modal>
          )}

          {/* Cost Summary Table */}
          <div className="mt-12">
            <h2 className="text-lg font-bold mb-1">Cost Summary by Vehicle</h2>
            <div className="text-sm text-gray-400 mb-3">Total maintenance spend per vehicle</div>
            <div className="overflow-x-auto rounded shadow">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Vehicle</th>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Status</th>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Total Services</th>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Total Cost (₹)</th>
                    <th className="px-4 py-2 text-xs uppercase text-gray-500">Last Service</th>
                  </tr>
                </thead>
                <tbody>
                  {costSummary.map(v => (
                    <tr key={v.vehicle} className={v.status === 'In Shop' ? 'bg-yellow-50 border-l-4 border-yellow-400' : 'bg-white'} style={v.status === 'In Shop' ? { borderLeft: '4px solid #facc15' } : {}}>
                      <td className="px-4 py-2 text-sm font-medium text-gray-700">{v.vehicle}</td>
                      <td className="px-4 py-2 text-sm">{v.status}</td>
                      <td className="px-4 py-2 text-sm">{v.totalServices}</td>
                      <td className="px-4 py-2 text-sm font-semibold text-red-600">₹{v.totalCost.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-2 text-sm">{v.lastService ? formatDate(v.lastService) : <span className="text-gray-300">—</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
    </main>
  );
}

// Helper for colored border
function getColor(color) {
  switch (color) {
    case 'blue': return '#3b82f6';
    case 'red': return '#ef4444';
    case 'orange': return '#f59e42';
    case 'green': return '#22c55e';
    case 'yellow': return '#facc15';
    default: return '#e5e7eb';
  }
}

// Simple Modal component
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
