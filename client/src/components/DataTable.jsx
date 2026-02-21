import React from 'react';

const DataTable = ({ columns, data, emptyText = 'No data found.', ...actions }) => {
  if (!data.length) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <img src="/empty-state.svg" alt="No data" className="w-32 mb-4 opacity-70" />
        <span className="text-gray-400">{emptyText}</span>
      </div>
    );
  }
  return (
    <div className="overflow-x-auto rounded shadow">
      <table className="min-w-full bg-white">
        <thead>
          <tr>
            {columns.map(col => (
              <th key={col.key} className="px-4 py-2 text-left bg-gray-50 font-semibold text-xs text-gray-600 uppercase tracking-wider">{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} className="hover:bg-gray-100 transition">
              {columns.map(col => (
                <td key={col.key} className="px-4 py-2 border-b text-sm">{col.render ? col.render(row, i, actions) : row[col.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
