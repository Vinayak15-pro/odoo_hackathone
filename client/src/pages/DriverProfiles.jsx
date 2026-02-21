import React, { useState, useMemo, useEffect } from 'react';
import { dummyDrivers } from '../data/dummyData';

const today = new Date().toISOString().slice(0, 10);
const statusCycle = ['Off Duty', 'On Duty', 'Suspended'];
function getNextStatus(current) {
  const idx = statusCycle.indexOf(current);
  return statusCycle[(idx + 1) % statusCycle.length];
}
function getSafetyColor(score) {
  if (score >= 90) return 'text-green-600';
  if (score >= 70) return 'text-yellow-600';
  return 'text-red-600';
}
function isExpired(expiry) {
  return expiry < today;
}

export default function DriverProfiles() {
  const [drivers, setDrivers] = useState(() => {
    return JSON.parse(localStorage.getItem('fleet_drivers') || 'null') || dummyDrivers;
  });
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: '',
    licenseNumber: '',
    licenseExpiry: '',
    licenseCategory: 'Truck',
    safetyScore: 100,
    status: 'Off Duty',
    tripsCompleted: 0,
    tripsTotal: 0,
  });
  const [formErrors, setFormErrors] = useState({});

  const expiredDrivers = useMemo(() => drivers.filter(d => isExpired(d.licenseExpiry)), [drivers]);

  useEffect(() => {
    localStorage.setItem('fleet_drivers', JSON.stringify(drivers));
  }, [drivers]);

  const handleStatusToggle = (id) => {
    setDrivers(ds => ds.map(d => d.id === id ? { ...d, status: getNextStatus(d.status) } : d));
  };

  const handleInput = (field, value) => {
    setForm(f => ({ ...f, [field]: value }));
    setFormErrors(e => ({ ...e, [field]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Required';
    if (!form.licenseNumber.trim()) e.licenseNumber = 'Required';
    if (!form.licenseExpiry) e.licenseExpiry = 'Required';
    if (!form.licenseCategory) e.licenseCategory = 'Required';
    setFormErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleAddDriver = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setDrivers(ds => [
      ...ds,
      {
        ...form,
        id: ds.length ? Math.max(...ds.map(d => d.id)) + 1 : 1,
      },
    ]);
    setShowModal(false);
    setForm({
      name: '', licenseNumber: '', licenseExpiry: '', licenseCategory: 'Truck', safetyScore: 100, status: 'Off Duty', tripsCompleted: 0, tripsTotal: 0,
    });
    setFormErrors({});
  };

  return (
    <main className="p-8 bg-white">
          {expiredDrivers.length > 0 && (
            <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded">
              <strong>Alert:</strong> {expiredDrivers.length} driver{expiredDrivers.length > 1 ? 's have' : ' has'} expired license!
            </div>
          )}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold">Driver Profiles</h1>
            <button className="bg-primary text-white px-4 py-2 rounded font-semibold hover:bg-blue-700 transition" onClick={() => setShowModal(true)}>
              + Add Driver
            </button>
          </div>
          <div className="overflow-x-auto rounded shadow">
            <table className="min-w-full bg-white">
              <thead>
                <tr>
                  <th className="px-4 py-2 text-left bg-gray-50 font-semibold text-xs text-gray-600 uppercase tracking-wider">Name</th>
                  <th className="px-4 py-2 text-left bg-gray-50 font-semibold text-xs text-gray-600 uppercase tracking-wider">License No</th>
                  <th className="px-4 py-2 text-left bg-gray-50 font-semibold text-xs text-gray-600 uppercase tracking-wider">Expiry Date</th>
                  <th className="px-4 py-2 text-left bg-gray-50 font-semibold text-xs text-gray-600 uppercase tracking-wider">Category</th>
                  <th className="px-4 py-2 text-left bg-gray-50 font-semibold text-xs text-gray-600 uppercase tracking-wider">Trips Done/Total</th>
                  <th className="px-4 py-2 text-left bg-gray-50 font-semibold text-xs text-gray-600 uppercase tracking-wider">Safety Score</th>
                  <th className="px-4 py-2 text-left bg-gray-50 font-semibold text-xs text-gray-600 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-2 text-left bg-gray-50 font-semibold text-xs text-gray-600 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {drivers.length === 0 ? (
                  <tr><td colSpan={8} className="text-center text-gray-400 py-8">No drivers found.</td></tr>
                ) : drivers.map(driver => {
                  const expired = isExpired(driver.licenseExpiry);
                  return (
                    <tr key={driver.id} className={expired ? 'bg-red-50' : ''}>
                      <td className="px-4 py-2">{driver.name}</td>
                      <td className="px-4 py-2">{driver.licenseNumber}</td>
                      <td className="px-4 py-2">
                        {driver.licenseExpiry}
                        {expired && <span className="ml-2 px-2 py-0.5 rounded text-xs bg-red-500 text-white">EXPIRED</span>}
                      </td>
                      <td className="px-4 py-2">{driver.licenseCategory}</td>
                      <td className="px-4 py-2">{driver.tripsCompleted}/{driver.tripsTotal}</td>
                      <td className={`px-4 py-2 font-bold ${getSafetyColor(driver.safetyScore)}`}>{driver.safetyScore}</td>
                      <td className="px-4 py-2">
                        <button className="px-2 py-1 rounded bg-gray-100 border text-xs font-semibold" onClick={() => handleStatusToggle(driver.id)}>
                          {driver.status}
                        </button>
                      </td>
                      <td className="px-4 py-2">
                        {/* Future: Edit/Delete actions */}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {/* Modal for Add Driver */}
          {showModal && (
            <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-lg relative">
                <h2 className="text-xl font-bold mb-4">Add Driver</h2>
                <form className="space-y-4" onSubmit={handleAddDriver}>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Full Name</label>
                      <input type="text" className={`w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 ${formErrors.name ? 'border-red-500 ring-red-200' : 'border-gray-300 focus:ring-blue-200'}`} value={form.name} onChange={e => handleInput('name', e.target.value)} />
                      {formErrors.name && <p className="text-xs text-red-500 mt-1">{formErrors.name}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">License Number</label>
                      <input type="text" className={`w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 ${formErrors.licenseNumber ? 'border-red-500 ring-red-200' : 'border-gray-300 focus:ring-blue-200'}`} value={form.licenseNumber} onChange={e => handleInput('licenseNumber', e.target.value)} />
                      {formErrors.licenseNumber && <p className="text-xs text-red-500 mt-1">{formErrors.licenseNumber}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">License Expiry Date</label>
                      <input type="date" className={`w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 ${formErrors.licenseExpiry ? 'border-red-500 ring-red-200' : 'border-gray-300 focus:ring-blue-200'}`} value={form.licenseExpiry} onChange={e => handleInput('licenseExpiry', e.target.value)} />
                      {formErrors.licenseExpiry && <p className="text-xs text-red-500 mt-1">{formErrors.licenseExpiry}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">License Category</label>
                      <select className={`w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 ${formErrors.licenseCategory ? 'border-red-500 ring-red-200' : 'border-gray-300 focus:ring-blue-200'}`} value={form.licenseCategory} onChange={e => handleInput('licenseCategory', e.target.value)}>
                        <option value="Truck">Truck</option>
                        <option value="Van">Van</option>
                        <option value="Bike">Bike</option>
                      </select>
                      {formErrors.licenseCategory && <p className="text-xs text-red-500 mt-1">{formErrors.licenseCategory}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Safety Score</label>
                      <input type="number" min="0" max="100" className="w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 border-gray-300 focus:ring-blue-200" value={form.safetyScore} onChange={e => handleInput('safetyScore', e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Status</label>
                      <select className="w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 border-gray-300 focus:ring-blue-200" value={form.status} onChange={e => handleInput('status', e.target.value)}>
                        <option value="Off Duty">Off Duty</option>
                        <option value="On Duty">On Duty</option>
                        <option value="Suspended">Suspended</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end mt-6 space-x-2">
                    <button type="button" className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300" onClick={() => setShowModal(false)}>Cancel</button>
                    <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Save</button>
                  </div>
                </form>
                <button className="absolute top-2 right-2 text-gray-400 hover:text-gray-700" onClick={() => setShowModal(false)} aria-label="Close">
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
