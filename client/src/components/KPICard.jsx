import React from 'react';

const colorMap = {
  blue: 'bg-blue-100 text-blue-700',
  red: 'bg-red-100 text-red-700',
  green: 'bg-green-100 text-green-700',
  yellow: 'bg-yellow-100 text-yellow-700',
};

const KPICard = ({ title, value, color = 'blue' }) => (
  <div className={`rounded-lg shadow px-6 py-4 flex flex-col items-start ${colorMap[color]}`}> 
    <span className="text-sm font-medium mb-1">{title}</span>
    <span className="text-2xl font-bold">{value}</span>
  </div>
);

export default KPICard;
