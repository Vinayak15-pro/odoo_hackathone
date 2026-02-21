import React, { useState, useEffect, useMemo } from 'react';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LineChart, Line, Legend } from 'recharts';

function formatCurrency(n) {
  return '₹' + Number(n || 0).toLocaleString('en-IN');
}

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

function getColorBg(color) {
  switch (color) {
    case 'blue': return '#dbeafe';
    case 'red': return '#fee2e2';
    case 'orange': return '#ffedd5';
    case 'green': return '#bbf7d0';
    case 'yellow': return '#fef9c3';
    default: return '#f3f4f6';
  }
}

export default function Analytics() {
  const [loading, setLoading] = useState(true);
  const [vehicles, setVehicles] = useState([]);
  const [trips, setTrips] = useState([]);
  const [fuelLogs, setFuelLogs] = useState([]);
  const [maintenance, setMaintenance] = useState([]);

  useEffect(() => {
    const seedData = () => {
      localStorage.setItem('fleet_vehicles', JSON.stringify([
        { id:1, name:'Truck Alpha', type:'Truck', status:'Available', maxCapacity:5000, odometer:45230, acquisitionCost:1500000 },
        { id:2, name:'Van Beta', type:'Van', status:'On Trip', maxCapacity:1000, odometer:12400, acquisitionCost:800000 },
        { id:3, name:'Van Gamma', type:'Van', status:'In Shop', maxCapacity:750, odometer:8900, acquisitionCost:750000 },
        { id:4, name:'Bike Delta', type:'Bike', status:'Available', maxCapacity:50, odometer:3200, acquisitionCost:80000 },
        { id:5, name:'Truck Epsilon', type:'Truck', status:'Available', maxCapacity:8000, odometer:67000, acquisitionCost:1800000 },
      ]));

      localStorage.setItem('fleet_trips', JSON.stringify([
        { id:1, vehicle:'Truck Alpha', vehicleId:1, driver:'John Doe', driverId:1, cargoWeight:3000, origin:'Ahmedabad', destination:'Surat', status:'Completed', revenue:45000, startOdometer:44000, endOdometer:44600, createdAt:'2025-09-15' },
        { id:2, vehicle:'Van Beta', vehicleId:2, driver:'Alex Kumar', driverId:3, cargoWeight:500, origin:'Ahmedabad', destination:'Vadodara', status:'Completed', revenue:28000, startOdometer:12000, endOdometer:12200, createdAt:'2025-10-20' },
        { id:3, vehicle:'Truck Epsilon', vehicleId:5, driver:'John Doe', driverId:1, cargoWeight:6000, origin:'Surat', destination:'Mumbai', status:'Completed', revenue:52000, startOdometer:66500, endOdometer:67000, createdAt:'2025-11-10' },
        { id:4, vehicle:'Van Beta', vehicleId:2, driver:'Alex Kumar', driverId:3, cargoWeight:400, origin:'Vadodara', destination:'Surat', status:'Completed', revenue:15000, startOdometer:12200, endOdometer:12500, createdAt:'2025-12-05' },
        { id:5, vehicle:'Truck Alpha', vehicleId:1, driver:'John Doe', driverId:1, cargoWeight:4000, origin:'Mumbai', destination:'Ahmedabad', status:'Dispatched', revenue:0, startOdometer:44600, endOdometer:0, createdAt:'2026-01-18' },
      ]));

      localStorage.setItem('fleet_fuel', JSON.stringify([
        { id:1, vehicleId:1, vehicle:'Truck Alpha', tripId:1, liters:75, cost:7500, date:'2025-09-15' },
        { id:2, vehicleId:2, vehicle:'Van Beta', tripId:2, liters:20, cost:2000, date:'2025-10-20' },
        { id:3, vehicleId:5, vehicle:'Truck Epsilon', tripId:3, liters:60, cost:6000, date:'2025-11-10' },
        { id:4, vehicleId:2, vehicle:'Van Beta', tripId:4, liters:15, cost:1500, date:'2025-12-05' },
        { id:5, vehicleId:4, vehicle:'Bike Delta', tripId:null, liters:3, cost:300, date:'2026-01-18' },
      ]));

      localStorage.setItem('fleet_maintenance', JSON.stringify([
        { id:1, vehicleId:3, vehicle:'Van Gamma', serviceType:'Engine Repair', cost:8500, date:'2025-10-18' },
        { id:2, vehicleId:1, vehicle:'Truck Alpha', serviceType:'Oil Change', cost:1200, date:'2025-11-10' },
        { id:3, vehicleId:2, vehicle:'Van Beta', serviceType:'Tire Change', cost:4500, date:'2025-12-05' },
      ]));
    };

    seedData();
    setVehicles(JSON.parse(localStorage.getItem('fleet_vehicles')) || []);
    setTrips(JSON.parse(localStorage.getItem('fleet_trips')) || []);
    setFuelLogs(JSON.parse(localStorage.getItem('fleet_fuel')) || []);
    setMaintenance(JSON.parse(localStorage.getItem('fleet_maintenance')) || []);

    const t = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(t);
  }, []);

  const totalFuelCost = useMemo(() => {
    return fuelLogs.reduce((sum, l) => sum + Number(l.cost), 0);
  }, [fuelLogs]);

  const onTripCount = useMemo(() => {
    return vehicles.filter((v) => v.status === 'On Trip').length;
  }, [vehicles]);

  const utilizationRate = useMemo(() => {
    return vehicles.length > 0 ? (onTripCount / vehicles.length * 100).toFixed(1) + '%' : '0%';
  }, [onTripCount, vehicles]);

  const totalOperational = useMemo(() => {
    return totalFuelCost + maintenance.reduce((sum, m) => sum + Number(m.cost), 0);
  }, [totalFuelCost, maintenance]);

  const latestMonthRevenue = useMemo(() => {
    return trips
      .filter((t) => t.status === 'Completed')
      .reduce((sum, t) => sum + Number(t.revenue), 0);
  }, [trips]);

  const netProfitThisMonth = useMemo(() => {
    return latestMonthRevenue - totalOperational;
  }, [latestMonthRevenue, totalOperational]);

  const metrics = [
    { label: 'Total Fuel Cost', value: formatCurrency(totalFuelCost), icon: '⛽', color: 'red' },
    { label: 'Fleet Utilization Rate', value: utilizationRate, icon: '🚛', color: 'blue' },
    { label: 'Total Operational Cost', value: formatCurrency(totalOperational), icon: '📊', color: 'orange' },
    { label: 'Net Profit This Month', value: formatCurrency(netProfitThisMonth), icon: '💰', color: netProfitThisMonth >= 0 ? 'green' : 'red' },
  ];

  const fuelEffData = useMemo(() => {
    return vehicles.map((v) => {
      const vTrips = trips.filter(
        (t) => t.vehicleId === v.id && t.endOdometer > t.startOdometer
      );
      const totalKm = vTrips.reduce(
        (sum, t) => sum + (t.endOdometer - t.startOdometer),
        0
      );
      const totalLiters = fuelLogs
        .filter((f) => f.vehicleId === v.id)
        .reduce((sum, f) => sum + Number(f.liters), 0);

      const defaults = { Truck: 8.0, Van: 12.0, Bike: 35.0 };

      return {
        vehicle: v.name,
        kmPerLiter:
          totalLiters > 0 && totalKm > 0
            ? Number((totalKm / totalLiters).toFixed(1))
            : defaults[v.type] || 10.0,
      };
    });
  }, [vehicles, trips, fuelLogs]);

  const monthlyData = useMemo(() => {
    const months = {};
    trips.filter((t) => t.status === 'Completed').forEach((t) => {
      const d = new Date(t.createdAt);
      const key = d.toLocaleString('en-IN', { month:'short', year:'numeric' });
      if (!months[key]) months[key] = { month:key, revenue:0, fuelCost:0, maintenance:0 };
      months[key].revenue += Number(t.revenue);
    });

    fuelLogs.forEach((f) => {
      const d = new Date(f.date);
      const key = d.toLocaleString('en-IN', { month:'short', year:'numeric' });
      if (months[key]) months[key].fuelCost += Number(f.cost);
    });

    maintenance.forEach((m) => {
      const d = new Date(m.date);
      const key = d.toLocaleString('en-IN', { month:'short', year:'numeric' });
      if (months[key]) months[key].maintenance += Number(m.cost);
    });

    return Object.values(months).map((m) => ({
      ...m,
      totalCost: m.fuelCost + m.maintenance,
      netProfit: m.revenue - m.fuelCost - m.maintenance
    }));
  }, [trips, fuelLogs, maintenance]);

  const roiTable = useMemo(() => {
    return vehicles.map((v) => {
      const vRevenue = trips
        .filter((t) => t.vehicleId === v.id && t.status === 'Completed')
        .reduce((sum, t) => sum + Number(t.revenue), 0);
      const vFuel = fuelLogs
        .filter((f) => f.vehicleId === v.id)
        .reduce((sum, f) => sum + Number(f.cost), 0);
      const vMaintenance = maintenance
        .filter((m) => m.vehicleId === v.id)
        .reduce((sum, m) => sum + Number(m.cost), 0);
      const net = vRevenue - vFuel - vMaintenance;
      const roi = v.acquisitionCost > 0 ? (net / v.acquisitionCost * 100).toFixed(2) : '0';
      const performance = Number(roi) > 3 ? 'Excellent' : Number(roi) > 1 ? 'Good' : Number(roi) > 0 ? 'Average' : 'Poor';
      const perf = performance === 'Excellent'
        ? { label: performance, color: 'green' }
        : performance === 'Good'
        ? { label: performance, color: 'blue' }
        : performance === 'Average'
        ? { label: performance, color: 'yellow' }
        : { label: performance, color: 'red' };
      return {
        vehicle: v.name,
        revenue: vRevenue,
        fuelCost: vFuel,
        maintenance: vMaintenance,
        acquisitionCost: Number(v.acquisitionCost),
        net,
        roi,
        performance,
        perf
      };
    });
  }, [vehicles, trips, fuelLogs, maintenance]);

  const roiGrand = useMemo(() => {
    const revenue = roiTable.reduce((s, v) => s + v.revenue, 0);
    const fuelCost = roiTable.reduce((s, v) => s + v.fuelCost, 0);
    const maintenanceCost = roiTable.reduce((s, v) => s + v.maintenance, 0);
    const net = roiTable.reduce((s, v) => s + v.net, 0);
    const acq = roiTable.reduce((s, v) => s + v.acquisitionCost, 0);
    const roi = acq ? ((net / acq) * 100).toFixed(2) : '0.00';
    return { revenue, fuelCost, maintenance: maintenanceCost, net, roi };
  }, [roiTable]);

  const summaryRows = monthlyData;
  const summaryGrand = useMemo(() => {
    const revenue = summaryRows.reduce((s, v) => s + v.revenue, 0);
    const fuelCost = summaryRows.reduce((s, v) => s + v.fuelCost, 0);
    const maintenanceCost = summaryRows.reduce((s, v) => s + v.maintenance, 0);
    const netProfitSum = summaryRows.reduce((s, v) => s + v.netProfit, 0);
    const margin = revenue ? ((netProfitSum / revenue) * 100).toFixed(1) + '%' : '0.0%';
    return { revenue, fuelCost, maintenance: maintenanceCost, netProfit: netProfitSum, margin };
  }, [summaryRows]);

  function exportCSV() {
    const headers = ['Month', 'Revenue', 'Fuel Cost', 'Maintenance', 'Net Profit', 'Margin'];
    const rows = summaryRows.map((row) => [
      row.month,
      row.revenue,
      row.fuelCost,
      row.maintenance,
      row.netProfit,
      row.revenue ? ((row.netProfit / row.revenue) * 100).toFixed(1) + '%' : '0.0%',
    ]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fleetflow_report.csv';
    a.click();
    toast.success('CSV downloaded!');
  }

  function exportPDF() {
    window.print();
    toast.success('Print dialog opened!');
  }

  if (loading) {
    return (
      <div className="p-8 bg-white">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-gray-200 animate-pulse rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div className="h-[300px] bg-gray-200 animate-pulse rounded-xl" />
          <div className="h-[300px] bg-gray-200 animate-pulse rounded-xl" />
        </div>
        <div className="h-40 bg-gray-200 animate-pulse rounded-xl mb-8" />
      </div>
    );
  }

  if (!summaryRows.length) {
    return (
      <div className="p-8 bg-white">
        <div className="text-center py-24">
          <div className="text-6xl mb-4">📊</div>
          <h3 className="text-lg font-semibold text-gray-600">No analytics data available</h3>
          <p className="text-gray-400 text-sm mt-1">Add vehicles, trips and fuel logs to see insights</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-only { display: block !important; }
        }
      `}</style>
      <main className="p-8 bg-white">
        <h1 className="text-3xl font-bold mb-8">Operational Analytics & Financial Reports</h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          {metrics.map((card) => (
            <div
              key={card.label}
              className={`flex items-center bg-white rounded-xl shadow-md border-l-8 pl-6 pr-8 py-6 border-${card.color}-500`}
              style={{ borderLeftColor: getColor(card.color) }}
            >
              <span className="text-4xl mr-6" aria-label={card.label}>{card.icon}</span>
              <div>
                <div className="text-3xl font-bold text-gray-800">{card.value}</div>
                <div className="text-sm text-gray-500 mt-1">{card.label}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="font-bold mb-1">Fuel Efficiency by Vehicle (km/L)</h2>
            <div className="text-xs text-gray-400 mb-3">Higher is better</div>
            <div style={{ width: '100%', height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={fuelEffData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="vehicle" />
                  <YAxis />
                  <Tooltip formatter={(v, n, p) => [`${v} km/L`, p.payload.vehicle]} />
                  <Bar dataKey="kmPerLiter">
                    {fuelEffData.map((entry, i) => (
                      <Cell key={i} fill={entry.kmPerLiter > 20 ? '#22c55e' : entry.kmPerLiter > 10 ? '#3b82f6' : '#ef4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="font-bold mb-1">Monthly Financial Trends</h2>
            <div className="text-xs text-gray-400 mb-3">Revenue vs Costs over time</div>
            <div style={{ width: '100%', height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(v, n) => [formatCurrency(v), n]} />
                  <Legend verticalAlign="bottom" height={36} />
                  <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#22c55e" strokeWidth={2} />
                  <Line type="monotone" dataKey="fuelCost" name="Fuel Cost" stroke="#ef4444" strokeWidth={2} />
                  <Line type="monotone" dataKey="netProfit" name="Net Profit" stroke="#3b82f6" strokeWidth={2} strokeDasharray="5 5" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="font-bold mb-1">Vehicle ROI Analysis</h2>
          <div className="text-sm text-gray-400 mb-3">Revenue generated vs operational costs</div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-xs uppercase text-gray-500">Vehicle</th>
                  <th className="px-4 py-2 text-xs uppercase text-gray-500">Revenue (₹)</th>
                  <th className="px-4 py-2 text-xs uppercase text-gray-500">Fuel Cost (₹)</th>
                  <th className="px-4 py-2 text-xs uppercase text-gray-500">Maintenance (₹)</th>
                  <th className="px-4 py-2 text-xs uppercase text-gray-500">Net (₹)</th>
                  <th className="px-4 py-2 text-xs uppercase text-gray-500">ROI %</th>
                  <th className="px-4 py-2 text-xs uppercase text-gray-500">Performance</th>
                </tr>
              </thead>
              <tbody>
                {roiTable.map((row) => (
                  <tr key={row.vehicle}>
                    <td className="px-4 py-2 text-sm font-medium text-gray-700">{row.vehicle}</td>
                    <td className="px-4 py-2 text-sm">{formatCurrency(row.revenue)}</td>
                    <td className="px-4 py-2 text-sm">{formatCurrency(row.fuelCost)}</td>
                    <td className="px-4 py-2 text-sm">{formatCurrency(row.maintenance)}</td>
                    <td className={`px-4 py-2 text-sm font-semibold ${row.net >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatCurrency(row.net)}</td>
                    <td className="px-4 py-2 text-sm">{row.roi}%</td>
                    <td className="px-4 py-2 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold bg-${row.perf.color}-100 text-${row.perf.color}-700`} style={{ background: getColorBg(row.perf.color), color: getColor(row.perf.color) }}>
                        {row.perf.label}
                      </span>
                    </td>
                  </tr>
                ))}
                <tr className="bg-gray-100 font-bold">
                  <td className="px-4 py-2">Grand Total</td>
                  <td className="px-4 py-2">{formatCurrency(roiGrand.revenue)}</td>
                  <td className="px-4 py-2">{formatCurrency(roiGrand.fuelCost)}</td>
                  <td className="px-4 py-2">{formatCurrency(roiGrand.maintenance)}</td>
                  <td className={`px-4 py-2 ${roiGrand.net >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatCurrency(roiGrand.net)}</td>
                  <td className="px-4 py-2">{roiGrand.roi}%</td>
                  <td className="px-4 py-2">-</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="font-bold mb-1">Monthly Financial Summary</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-xs uppercase text-gray-500">Month</th>
                  <th className="px-4 py-2 text-xs uppercase text-gray-500">Revenue (₹)</th>
                  <th className="px-4 py-2 text-xs uppercase text-gray-500">Fuel Cost (₹)</th>
                  <th className="px-4 py-2 text-xs uppercase text-gray-500">Maintenance (₹)</th>
                  <th className="px-4 py-2 text-xs uppercase text-gray-500">Net Profit (₹)</th>
                  <th className="px-4 py-2 text-xs uppercase text-gray-500">Margin %</th>
                </tr>
              </thead>
              <tbody>
                {summaryRows.map((row, i) => {
                  const margin = row.revenue ? ((row.netProfit / row.revenue) * 100).toFixed(1) : '0.0';
                  const isLatest = i === summaryRows.length - 1;
                  return (
                    <tr key={row.month} className={`${i % 2 === 0 ? 'bg-white' : 'bg-gray-50'} ${isLatest ? 'font-bold border-l-4 border-blue-500' : ''}`} style={isLatest ? { borderLeft: '4px solid #3b82f6' } : {}}>
                      <td className="px-4 py-2">{row.month}</td>
                      <td className="px-4 py-2">{formatCurrency(row.revenue)}</td>
                      <td className="px-4 py-2">{formatCurrency(row.fuelCost)}</td>
                      <td className="px-4 py-2">{formatCurrency(row.maintenance)}</td>
                      <td className={`px-4 py-2 ${row.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatCurrency(row.netProfit)}</td>
                      <td className={`px-4 py-2 ${margin > 20 ? 'text-green-600' : margin > 10 ? 'text-yellow-600' : 'text-red-600'}`}>{margin}%</td>
                    </tr>
                  );
                })}
                <tr className="bg-gray-100 font-bold">
                  <td className="px-4 py-2">Grand Total</td>
                  <td className="px-4 py-2">{formatCurrency(summaryGrand.revenue)}</td>
                  <td className="px-4 py-2">{formatCurrency(summaryGrand.fuelCost)}</td>
                  <td className="px-4 py-2">{formatCurrency(summaryGrand.maintenance)}</td>
                  <td className={`px-4 py-2 ${summaryGrand.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatCurrency(summaryGrand.netProfit)}</td>
                  <td className="px-4 py-2">{summaryGrand.margin}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="flex gap-4 mt-4 justify-end no-print">
            <button onClick={exportCSV} className="bg-primary text-white px-4 py-2 rounded">📥 Download CSV</button>
            <button onClick={exportPDF} className="bg-primary text-white px-4 py-2 rounded">📄 Download PDF</button>
          </div>
        </div>
      </main>
    </>
  );
}
