// TODO: Replace with API call
export const dummyMonthlyData = [
  { month:"Sep 2024", revenue:85000, fuelCost:18000, maintenance:12000 },
  { month:"Oct 2024", revenue:92000, fuelCost:19500, maintenance:8000 },
  { month:"Nov 2024", revenue:78000, fuelCost:17000, maintenance:15000 },
  { month:"Dec 2024", revenue:110000, fuelCost:22000, maintenance:9000 },
  { month:"Jan 2025", revenue:95000, fuelCost:20000, maintenance:11000 },
  { month:"Feb 2025", revenue:88000, fuelCost:18500, maintenance:14200 },
];

// TODO: Replace with API call
export const dummyFuelEfficiency = [
  { vehicle:"Truck Alpha", kmPerLiter:8.2 },
  { vehicle:"Van Beta", kmPerLiter:12.5 },
  { vehicle:"Van Gamma", kmPerLiter:11.8 },
  { vehicle:"Bike Delta", kmPerLiter:35.0 },
  { vehicle:"Truck Epsilon", kmPerLiter:7.6 },
];

// TODO: Replace with API call
export const dummyVehicleROI = [
  { vehicle:"Truck Alpha", revenue:45000, fuelCost:9500, maintenance:9700, acquisitionCost:1500000 },
  { vehicle:"Van Beta", revenue:28000, fuelCost:2000, maintenance:4500, acquisitionCost:800000 },
  { vehicle:"Van Gamma", revenue:15000, fuelCost:1800, maintenance:8500, acquisitionCost:750000 },
  { vehicle:"Bike Delta", revenue:8000, fuelCost:500, maintenance:0, acquisitionCost:80000 },
  { vehicle:"Truck Epsilon", revenue:52000, fuelCost:0, maintenance:0, acquisitionCost:1800000 },
];
// TODO: Replace with API call
export const dummyFuelLogs = [
  { id:1, vehicleId:1, vehicle:"Truck Alpha",
    tripId:1, trip:"Trip #1 — Ahmedabad→Surat",
    liters:45, cost:4500, date:"2024-02-15" },
  { id:2, vehicleId:2, vehicle:"Van Beta",
    tripId:2, trip:"Trip #2 — Ahmedabad→Vadodara",
    liters:20, cost:2000, date:"2024-02-20" },
  { id:3, vehicleId:4, vehicle:"Bike Delta",
    tripId:null, trip:"No trip linked",
    liters:5, cost:500, date:"2024-02-19" },
  { id:4, vehicleId:1, vehicle:"Truck Alpha",
    tripId:null, trip:"No trip linked",
    liters:50, cost:5000, date:"2024-02-10" },
  { id:5, vehicleId:3, vehicle:"Van Gamma",
    tripId:null, trip:"No trip linked",
    liters:18, cost:1800, date:"2024-02-08" },
];
export const dummyVehicles = [
  { id:1, name:"Truck Alpha", model:"Tata 407", licensePlate:"GJ01AB1234", type:"Truck", maxCapacity:5000, odometer:45230, acquisitionCost:1500000, status:"Available" },
  { id:2, name:"Van Beta", model:"Force Traveller", licensePlate:"GJ01CD5678", type:"Van", maxCapacity:1000, odometer:12400, acquisitionCost:800000, status:"On Trip" },
  { id:3, name:"Van Gamma", model:"Mahindra Supro", licensePlate:"GJ01EF9012", type:"Van", maxCapacity:750, odometer:8900, acquisitionCost:800000, status:"In Shop" },
  { id:4, name:"Bike Delta", model:"Hero Splendor", licensePlate:"GJ01GH3456", type:"Bike", maxCapacity:50, odometer:3200, acquisitionCost:80000, status:"Available" },
  { id:5, name:"Truck Epsilon", model:"Ashok Leyland", licensePlate:"GJ01IJ7890", type:"Truck", maxCapacity:8000, odometer:67000, acquisitionCost:1500000, status:"Available" },
];

export const dummyDrivers = [
  { id:1, name:"John Doe", licenseNumber:"DL001", licenseExpiry:"2026-05-15", licenseCategory:"Truck", status:"Off Duty", safetyScore:92, tripsCompleted:45, tripsTotal:48 },
  { id:2, name:"Jane Smith", licenseNumber:"DL002", licenseExpiry:"2024-01-01", licenseCategory:"Van", status:"Suspended", safetyScore:67, tripsCompleted:23, tripsTotal:30 },
  { id:3, name:"Alex Kumar", licenseNumber:"DL003", licenseExpiry:"2027-08-20", licenseCategory:"Van", status:"On Duty", safetyScore:88, tripsCompleted:12, tripsTotal:12 },
];

export const dummyTrips = [
  { id:1, vehicle:"Truck Alpha", driver:"John Doe", cargoWeight:3000, origin:"Ahmedabad", destination:"Surat", status:"Completed", createdAt:"2024-02-15" },
  { id:2, vehicle:"Van Beta", driver:"Alex Kumar", cargoWeight:500, origin:"Ahmedabad", destination:"Vadodara", status:"Dispatched", createdAt:"2024-02-20" },
  { id:3, vehicle:"Truck Epsilon", driver:"John Doe", cargoWeight:6000, origin:"Surat", destination:"Mumbai", status:"Draft", createdAt:"2024-02-21" },
];

export const dummyKPIs = {
  activeFleet: 2,
  maintenanceAlerts: 1,
  utilizationRate: 60,
  pendingCargo: 1
};


// TODO: Replace with API call
export const dummyMaintenance = [
  { id:1, vehicleId:3, vehicle:"Van Gamma",
    serviceType:"Engine Repair", cost:8500,
    date:"2024-02-18", notes:"Major engine overhaul" },
  { id:2, vehicleId:1, vehicle:"Truck Alpha",
    serviceType:"Oil Change", cost:1200,
    date:"2024-02-10", notes:"Regular service" },
  { id:3, vehicleId:2, vehicle:"Van Beta",
    serviceType:"Tire Change", cost:4500,
    date:"2024-02-05", notes:"All 4 tires replaced" },
];
