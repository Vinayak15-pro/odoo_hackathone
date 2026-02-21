import React, { useEffect, useMemo, useState } from 'react';
import DataTable from '../components/DataTable';
import StatusPill from '../components/StatusPill';
import { dummyVehicles } from '../data/dummyData';

const baseColumns = [
  { key: 'id', label: 'ID' },
  { key: 'name', label: 'Name/Model', render: (row) => `${row.name} / ${row.model}` },
  { key: 'plate', label: 'Plate' },
  { key: 'type', label: 'Type' },
  { key: 'capacity', label: 'Capacity (kg)' },
  { key: 'odometer', label: 'Odometer' },
  { key: 'status', label: 'Status', render: (row) => <StatusPill status={row.status} /> },
];

export default function VehicleRegistry() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const canEdit = user.role === 'manager';

  const [vehicles, setVehicles] = useState(() => {
    return JSON.parse(localStorage.getItem('fleet_vehicles') || 'null') || dummyVehicles;
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    model: '',
    plate: '',
    type: '',
    capacity: '',
    odometer: '',
    status: 'Available',
  });
  const [formErrors, setFormErrors] = useState({});

  React.useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem('fleet_vehicles', JSON.stringify(vehicles));
  }, [vehicles]);

  const columns = useMemo(() => {
    if (!canEdit) return baseColumns;
    return [
      ...baseColumns,
      {
        key: 'actions',
        label: 'Actions',
        render: (row, _, { onEdit, onDelete, onToggleRetired }) => (
          <div className="flex gap-2">
            <button className="text-blue-600 hover:underline" onClick={() => onEdit(row)}>Edit</button>
            <button className="text-red-600 hover:underline" onClick={() => onDelete(row.id)}>Delete</button>
            <button className="text-gray-600 hover:underline" onClick={() => onToggleRetired(row.id)}>
              {row.status === 'Retired' ? 'Unretire' : 'Retire'}
            </button>
          </div>
        ),
      },
    ];
  }, [canEdit]);

  const total = vehicles.length;
  const available = vehicles.filter((v) => v.status === 'Available').length;
  const onTrip = vehicles.filter((v) => v.status === 'On Trip').length;
  const inShop = vehicles.filter((v) => v.status === 'In Shop').length;

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Name is required';
    if (!formData.model.trim()) errors.model = 'Model is required';
    if (!formData.plate.trim()) errors.plate = 'Plate is required';
    if (!formData.type.trim()) errors.type = 'Type is required';
    if (!formData.capacity || Number.isNaN(Number(formData.capacity))) errors.capacity = 'Capacity is required';
    if (!formData.odometer || Number.isNaN(Number(formData.odometer))) errors.odometer = 'Odometer is required';
    if (!formData.status) errors.status = 'Status is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const resetForm = () => {
    setModalMode('add');
    setEditId(null);
    setFormData({
      name: '',
      model: '',
      plate: '',
      type: '',
      capacity: '',
      odometer: '',
      status: 'Available',
    });
    setFormErrors({});
  };

  const handleSaveVehicle = () => {
    if (!validateForm()) return;

    const payload = {
      name: formData.name,
      model: formData.model,
      plate: formData.plate,
      type: formData.type,
      capacity: Number(formData.capacity),
      odometer: Number(formData.odometer),
      status: formData.status,
    };

    if (modalMode === 'edit' && editId !== null) {
      setVehicles((prev) => prev.map((vehicle) => (vehicle.id === editId ? { ...vehicle, ...payload } : vehicle)));
    } else {
      setVehicles((prev) => [
        ...prev,
        { id: prev.length ? Math.max(...prev.map((v) => v.id)) + 1 : 1, ...payload },
      ]);
    }

    setShowModal(false);
    resetForm();
  };

  const handleInput = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setFormErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleEditVehicle = (vehicle) => {
    setModalMode('edit');
    setEditId(vehicle.id);
    setFormData({
      name: vehicle.name,
      model: vehicle.model,
      plate: vehicle.plate,
      type: vehicle.type,
      capacity: String(vehicle.capacity),
      odometer: String(vehicle.odometer),
      status: vehicle.status,
    });
    setFormErrors({});
    setShowModal(true);
  };

  const handleDeleteVehicle = (vehicleId) => {
    setVehicles((prev) => prev.filter((vehicle) => vehicle.id !== vehicleId));
  };

  const handleToggleRetired = (vehicleId) => {
    setVehicles((prev) =>
      prev.map((vehicle) =>
        vehicle.id === vehicleId
          ? { ...vehicle, status: vehicle.status === 'Retired' ? 'Available' : 'Retired' }
          : vehicle
      )
    );
  };

  const tableActions = {
    onEdit: handleEditVehicle,
    onDelete: handleDeleteVehicle,
    onToggleRetired: handleToggleRetired,
  };

  return (
    <main className="p-8 bg-white">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Vehicle Registry</h1>
        {canEdit && (
          <button
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="bg-primary text-white px-4 py-2 rounded font-semibold hover:bg-blue-700 transition"
          >
            + Add Vehicle
          </button>
        )}
      </div>

      <div className="flex gap-6 mb-6">
        <div className="bg-white shadow rounded px-6 py-3 flex flex-col items-center">
          <span className="text-xs text-gray-500">Total</span>
          <span className="text-lg font-bold">{total}</span>
        </div>
        <div className="bg-white shadow rounded px-6 py-3 flex flex-col items-center">
          <span className="text-xs text-gray-500">Available</span>
          <span className="text-lg font-bold text-green-600">{available}</span>
        </div>
        <div className="bg-white shadow rounded px-6 py-3 flex flex-col items-center">
          <span className="text-xs text-gray-500">On Trip</span>
          <span className="text-lg font-bold text-blue-600">{onTrip}</span>
        </div>
        <div className="bg-white shadow rounded px-6 py-3 flex flex-col items-center">
          <span className="text-xs text-gray-500">In Shop</span>
          <span className="text-lg font-bold text-red-600">{inShop}</span>
        </div>
      </div>

      {error ? (
        <div className="flex flex-col items-center justify-center py-12">
          <span className="text-red-500 font-semibold mb-2">{error}</span>
          <button
            className="text-blue-600 underline"
            onClick={() => {
              setError(null);
              setLoading(true);
              setTimeout(() => setLoading(false), 800);
            }}
          >
            Retry
          </button>
        </div>
      ) : loading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <svg className="animate-spin h-8 w-8 text-blue-500 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
          </svg>
          <span className="text-gray-400">Loading vehicles...</span>
        </div>
      ) : (
        <DataTable columns={columns} data={vehicles} emptyText="No vehicles found." {...tableActions} />
      )}

      {canEdit && showModal && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-lg relative">
            <h2 className="text-xl font-bold mb-4">{modalMode === 'edit' ? 'Edit Vehicle' : 'Add Vehicle'}</h2>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveVehicle();
              }}
            >
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Name</label>
                  <input
                    type="text"
                    className={`w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 ${formErrors.name ? 'border-red-500 ring-red-200' : 'border-gray-300 focus:ring-blue-200'}`}
                    value={formData.name}
                    onChange={(e) => handleInput('name', e.target.value)}
                  />
                  {formErrors.name && <p className="text-xs text-red-500 mt-1">{formErrors.name}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Model</label>
                  <input
                    type="text"
                    className={`w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 ${formErrors.model ? 'border-red-500 ring-red-200' : 'border-gray-300 focus:ring-blue-200'}`}
                    value={formData.model}
                    onChange={(e) => handleInput('model', e.target.value)}
                  />
                  {formErrors.model && <p className="text-xs text-red-500 mt-1">{formErrors.model}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Plate</label>
                  <input
                    type="text"
                    className={`w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 ${formErrors.plate ? 'border-red-500 ring-red-200' : 'border-gray-300 focus:ring-blue-200'}`}
                    value={formData.plate}
                    onChange={(e) => handleInput('plate', e.target.value)}
                  />
                  {formErrors.plate && <p className="text-xs text-red-500 mt-1">{formErrors.plate}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Type</label>
                  <input
                    type="text"
                    className={`w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 ${formErrors.type ? 'border-red-500 ring-red-200' : 'border-gray-300 focus:ring-blue-200'}`}
                    value={formData.type}
                    onChange={(e) => handleInput('type', e.target.value)}
                  />
                  {formErrors.type && <p className="text-xs text-red-500 mt-1">{formErrors.type}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Capacity (kg)</label>
                  <input
                    type="number"
                    className={`w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 ${formErrors.capacity ? 'border-red-500 ring-red-200' : 'border-gray-300 focus:ring-blue-200'}`}
                    value={formData.capacity}
                    onChange={(e) => handleInput('capacity', e.target.value)}
                  />
                  {formErrors.capacity && <p className="text-xs text-red-500 mt-1">{formErrors.capacity}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Odometer</label>
                  <input
                    type="number"
                    className={`w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 ${formErrors.odometer ? 'border-red-500 ring-red-200' : 'border-gray-300 focus:ring-blue-200'}`}
                    value={formData.odometer}
                    onChange={(e) => handleInput('odometer', e.target.value)}
                  />
                  {formErrors.odometer && <p className="text-xs text-red-500 mt-1">{formErrors.odometer}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Status</label>
                  <select
                    className={`w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 ${formErrors.status ? 'border-red-500 ring-red-200' : 'border-gray-300 focus:ring-blue-200'}`}
                    value={formData.status}
                    onChange={(e) => handleInput('status', e.target.value)}
                  >
                    <option value="Available">Available</option>
                    <option value="On Trip">On Trip</option>
                    <option value="In Shop">In Shop</option>
                    <option value="Retired">Retired</option>
                  </select>
                  {formErrors.status && <p className="text-xs text-red-500 mt-1">{formErrors.status}</p>}
                </div>
              </div>
              <div className="flex justify-end mt-6 space-x-2">
                <button
                  type="button"
                  className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                  Save
                </button>
              </div>
            </form>
            <button
              className="absolute top-2 right-2 text-gray-400 hover:text-gray-700"
              onClick={() => {
                setShowModal(false);
                resetForm();
              }}
              aria-label="Close"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
