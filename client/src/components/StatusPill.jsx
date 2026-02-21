import React from 'react';

const statusColors = {
  'Available': 'bg-green-100 text-green-700',
  'On Trip': 'bg-blue-100 text-blue-700',
  'In Shop': 'bg-red-100 text-red-700',
  'Retired': 'bg-gray-300 text-gray-600',
  'Draft': 'bg-gray-100 text-gray-700',
  'Completed': 'bg-green-100 text-green-700',
  'Cancelled': 'bg-red-100 text-red-700',
  'On Duty': 'bg-blue-100 text-blue-700',
  'Off Duty': 'bg-gray-100 text-gray-700',
  'Suspended': 'bg-red-100 text-red-700',
};

const StatusPill = ({ status }) => (
  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[status] || 'bg-gray-200 text-gray-700'}`}>{status}</span>
);

export default StatusPill;
