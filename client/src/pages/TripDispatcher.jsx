import React, { useEffect, useState, useMemo } from 'react';
import { dummyTrips, dummyVehicles, dummyDrivers } from '../data/dummyData';
import toast from 'react-hot-toast';

const statusTabs = ['All', 'Draft', 'Dispatched', 'Completed', 'Cancelled'];

function formatDate(date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-GB');
}

export default function TripDispatcher() {
  const [trips, setTrips] = useState(() => {
    return JSON.parse(localStorage.getItem('fleet_trips') || 'null') || dummyTrips;
  });
  const [vehicles, setVehicles] = useState(() => {
    return JSON.parse(localStorage.getItem('fleet_vehicles') || 'null') || dummyVehicles;
  });
  const [drivers, setDrivers] = useState(() => {
    return JSON.parse(localStorage.getItem('fleet_drivers') || 'null') || dummyDrivers;
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('All');
  const [showNewTrip, setShowNewTrip] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [completeTrip, setCompleteTrip] = useState(null);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [cancelTrip, setCancelTrip] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError('');
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    localStorage.setItem('fleet_trips', JSON.stringify(trips));
  }, [trips]);

  useEffect(() => {
    localStorage.setItem('fleet_vehicles', JSON.stringify(vehicles));
  }, [vehicles]);

  useEffect(() => {
    localStorage.setItem('fleet_drivers', JSON.stringify(drivers));
  }, [drivers]);

  const stats = useMemo(() => {
    const total = trips.length;
    const active = trips.filter((t) => t.status === 'Draft' || t.status === 'Dispatched').length;
    const completed = trips.filter((t) => t.status === 'Completed').length;
    const cancelled = trips.filter((t) => t.status === 'Cancelled').length;
    return { total, active, completed, cancelled };
  }, [trips]);

  const filteredTrips = useMemo(() => {
    if (activeTab === 'All') return trips;
    return trips.filter((t) => t.status === activeTab);
  }, [trips, activeTab]);

  const tabCounts = useMemo(() => {
    const counts = { All: trips.length };
    statusTabs.slice(1).forEach((tab) => {
      counts[tab] = trips.filter((t) => t.status === tab).length;
    });
    return counts;
  }, [trips]);

  const columns = [
    { key: 'id', label: 'Trip ID' },
    { key: 'vehicle', label: 'Vehicle' },
    { key: 'driver', label: 'Driver' },
    { key: 'cargoWeight', label: 'Cargo (kg)' },
    { key: 'origin', label: 'Origin' },
    { key: 'destination', label: 'Destination' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <span
          className={`px-2 py-1 rounded text-xs font-semibold ${
            row.status === 'Draft'
              ? 'bg-yellow-100 text-yellow-800'
              : row.status === 'Dispatched'
              ? 'bg-blue-100 text-blue-800'
              : row.status === 'Completed'
              ? 'bg-green-100 text-green-800'
              : row.status === 'Cancelled'
              ? 'bg-red-100 text-red-700'
              : ''
          }`}
        >
          {row.status}
        </span>
      ),
    },
    { key: 'createdAt', label: 'Date', render: (row) => formatDate(row.createdAt) },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex gap-2">
          {row.status === 'Draft' && (
            <button className="text-primary underline" onClick={() => handleDispatch(row)}>
              Dispatch
            </button>
          )}
          {row.status === 'Dispatched' && (
            <button
              className="text-green-700 underline"
              onClick={() => {
                setCompleteTrip(row);
                setShowCompleteModal(true);
              }}
            >
              Complete
            </button>
          )}
          {(row.status === 'Draft' || row.status === 'Dispatched') && (
            <button
              className="text-red-500 underline"
              onClick={() => {
                setCancelTrip(row);
                setShowCancelDialog(true);
              }}
            >
              Cancel
            </button>
          )}
        </div>
      ),
    },
  ];

  function handleDispatch(trip) {
    setTrips((prev) => prev.map((t) => (t.id === trip.id ? { ...t, status: 'Dispatched' } : t)));
    const fleetVehicles = JSON.parse(localStorage.getItem('fleet_vehicles') || '[]');
    const updatedVehicles = fleetVehicles.map((v) =>
      (trip.vehicleId ? v.id === Number(trip.vehicleId) : v.name === trip.vehicle)
        ? { ...v, status: 'On Trip' }
        : v
    );
    localStorage.setItem('fleet_vehicles', JSON.stringify(updatedVehicles));
    setVehicles(updatedVehicles.length ? updatedVehicles : vehicles);
    toast.success(`Trip #${trip.id} dispatched!`);
  }

  function handleComplete(trip, completionData) {
    setTrips((prev) =>
      prev.map((t) => (t.id === trip.id ? { ...t, status: 'Completed', ...completionData } : t))
    );
    const fleetVehicles = JSON.parse(localStorage.getItem('fleet_vehicles') || '[]');
    const updatedVehicles = fleetVehicles.map((v) =>
      (trip.vehicleId ? v.id === Number(trip.vehicleId) : v.name === trip.vehicle)
        ? { ...v, status: 'Available' }
        : v
    );
    localStorage.setItem('fleet_vehicles', JSON.stringify(updatedVehicles));
    setVehicles(updatedVehicles.length ? updatedVehicles : vehicles);

    const fleetDrivers = JSON.parse(localStorage.getItem('fleet_drivers') || '[]');
    const updatedDrivers = fleetDrivers.map((d) =>
      (trip.driverId ? d.id === Number(trip.driverId) : d.name === trip.driver)
        ? { ...d, status: 'Off Duty' }
        : d
    );
    localStorage.setItem('fleet_drivers', JSON.stringify(updatedDrivers));
    setDrivers(updatedDrivers.length ? updatedDrivers : drivers);

    setShowCompleteModal(false);
    setCompleteTrip(null);
    toast.success(`Trip #${trip.id} marked as completed.`);
  }

  function handleCancel(trip, reason) {
    setTrips((prev) => prev.map((t) => (t.id === trip.id ? { ...t, status: 'Cancelled', cancelReason: reason } : t)));
    setShowCancelDialog(false);
    setCancelTrip(null);
    toast.success(`Trip #${trip.id} cancelled.`);
  }

  return (
    <main className="p-8 bg-white">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Trip Dispatcher</h1>
        <button
          onClick={() => setShowNewTrip(true)}
          className="bg-primary text-white px-4 py-2 rounded font-semibold hover:bg-blue-700 transition"
        >
          + New Trip
        </button>
      </div>

      <div className="flex gap-4 mb-4">
        <div className="bg-white border rounded px-4 py-2 text-center text-xs font-semibold">Total Trips: {stats.total}</div>
        <div className="bg-white border rounded px-4 py-2 text-center text-xs font-semibold">Active: {stats.active}</div>
        <div className="bg-white border rounded px-4 py-2 text-center text-xs font-semibold">Completed: {stats.completed}</div>
        <div className="bg-white border rounded px-4 py-2 text-center text-xs font-semibold">Cancelled: {stats.cancelled}</div>
      </div>

      <div className="flex gap-6 border-b mb-4">
        {statusTabs.map((tab) => (
          <button
            key={tab}
            className={`pb-2 font-semibold relative ${activeTab === tab ? 'text-blue-700 border-b-2 border-blue-700' : 'text-gray-500'}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab} <span className="ml-1 text-xs bg-gray-100 px-2 py-0.5 rounded">{tabCounts[tab]}</span>
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded shadow min-h-[200px] bg-white">
        {loading ? (
          <div className="flex items-center justify-center h-40 text-gray-400 animate-pulse">Loading trips...</div>
        ) : error ? (
          <div className="flex items-center justify-center h-40 text-red-500">{error}</div>
        ) : filteredTrips.length === 0 ? (
          <div className="flex items-center justify-center h-40 text-gray-400">
            No {activeTab === 'All' ? '' : activeTab.toLowerCase() + ' '}trips found.
          </div>
        ) : (
          <table className="min-w-full bg-white">
            <thead>
              <tr>
                {columns.map((col) => (
                  <th key={col.key} className="px-4 py-2 text-left bg-gray-50 font-semibold text-xs text-gray-600 uppercase tracking-wider">
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredTrips.map((trip) => (
                <tr key={trip.id}>
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-2 border-b text-sm">
                      {col.render ? col.render(trip) : trip[col.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showCompleteModal && completeTrip && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" tabIndex={-1} aria-modal="true" role="dialog">
          <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md relative">
            <button
              aria-label="Close"
              className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl"
              onClick={() => {
                setShowCompleteModal(false);
                setCompleteTrip(null);
              }}
            >
              &times;
            </button>
            <h2 className="text-xl font-bold mb-4">Complete Trip #{completeTrip.id}</h2>
            <CompleteTripForm
              trip={completeTrip}
              onComplete={handleComplete}
              onCancel={() => {
                setShowCompleteModal(false);
                setCompleteTrip(null);
              }}
            />
          </div>
        </div>
      )}

      {showCancelDialog && cancelTrip && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" tabIndex={-1} aria-modal="true" role="dialog">
          <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md relative">
            <button
              aria-label="Close"
              className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl"
              onClick={() => {
                setShowCancelDialog(false);
                setCancelTrip(null);
              }}
            >
              &times;
            </button>
            <h2 className="text-xl font-bold mb-4">Cancel Trip #{cancelTrip.id}</h2>
            <CancelTripForm
              trip={cancelTrip}
              onCancel={handleCancel}
              onClose={() => {
                setShowCancelDialog(false);
                setCancelTrip(null);
              }}
            />
          </div>
        </div>
      )}

      {showNewTrip && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" tabIndex={-1} aria-modal="true" role="dialog">
          <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-lg relative">
            <button aria-label="Close" className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl" onClick={() => setShowNewTrip(false)}>
              &times;
            </button>
            <h2 className="text-xl font-bold mb-4">New Trip</h2>
            <NewTripForm
              vehicles={vehicles}
              drivers={drivers}
              onAdd={(trip) => {
                setTrips((prev) => [
                  { ...trip, id: Math.max(0, ...prev.map((t) => t.id)) + 1, status: 'Draft', createdAt: new Date().toISOString() },
                  ...prev,
                ]);
                setShowNewTrip(false);
                toast.success('Trip created!');
              }}
              onCancel={() => setShowNewTrip(false)}
            />
          </div>
        </div>
      )}
    </main>
  );
}

function NewTripForm({ vehicles, drivers, onAdd, onCancel }) {
  const [form, setForm] = useState({
    vehicleId: '',
    vehicle: '',
    driverId: '',
    driver: '',
    cargoWeight: '',
    origin: '',
    destination: '',
  });

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!form.vehicle || !form.driver || !form.cargoWeight || !form.origin || !form.destination) {
          toast.error('Please fill all fields');
          return;
        }
        onAdd({ ...form, cargoWeight: Number(form.cargoWeight) });
      }}
    >
      <select
        className="w-full border rounded px-3 py-2"
        value={form.vehicleId}
        onChange={(e) => {
          const selected = vehicles.find((v) => v.id === Number(e.target.value));
          setForm((f) => ({ ...f, vehicleId: e.target.value, vehicle: selected?.name || '' }));
        }}
      >
        <option value="">Select Vehicle</option>
        {vehicles.map((v) => (
          <option key={v.id} value={v.id}>
            {v.name}
          </option>
        ))}
      </select>
      <select
        className="w-full border rounded px-3 py-2"
        value={form.driverId}
        onChange={(e) => {
          const selected = drivers.find((d) => d.id === Number(e.target.value));
          setForm((f) => ({ ...f, driverId: e.target.value, driver: selected?.name || '' }));
        }}
      >
        <option value="">Select Driver</option>
        {drivers.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
          </option>
        ))}
      </select>
      <input
        type="number"
        className="w-full border rounded px-3 py-2"
        placeholder="Cargo Weight (kg)"
        value={form.cargoWeight}
        onChange={(e) => setForm((f) => ({ ...f, cargoWeight: e.target.value }))}
      />
      <input className="w-full border rounded px-3 py-2" placeholder="Origin" value={form.origin} onChange={(e) => setForm((f) => ({ ...f, origin: e.target.value }))} />
      <input
        className="w-full border rounded px-3 py-2"
        placeholder="Destination"
        value={form.destination}
        onChange={(e) => setForm((f) => ({ ...f, destination: e.target.value }))}
      />
      <div className="flex gap-2 justify-end">
        <button type="button" className="px-4 py-2 bg-gray-200 rounded" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">
          Create
        </button>
      </div>
    </form>
  );
}

function CompleteTripForm({ trip, onComplete, onCancel }) {
  const [distance, setDistance] = useState('');
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        onComplete(trip, { distance: distance ? Number(distance) : undefined });
      }}
    >
      <input
        type="number"
        className="w-full border rounded px-3 py-2"
        placeholder="Distance covered (optional)"
        value={distance}
        onChange={(e) => setDistance(e.target.value)}
      />
      <div className="flex gap-2 justify-end">
        <button type="button" className="px-4 py-2 bg-gray-200 rounded" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded">
          Confirm
        </button>
      </div>
    </form>
  );
}

function CancelTripForm({ trip, onCancel, onClose }) {
  const [reason, setReason] = useState('');
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        onCancel(trip, reason || 'Cancelled by user');
      }}
    >
      <textarea
        className="w-full border rounded px-3 py-2"
        placeholder="Reason"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
      />
      <div className="flex gap-2 justify-end">
        <button type="button" className="px-4 py-2 bg-gray-200 rounded" onClick={onClose}>
          Close
        </button>
        <button type="submit" className="px-4 py-2 bg-red-600 text-white rounded">
          Confirm Cancel
        </button>
      </div>
    </form>
  );
}
