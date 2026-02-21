import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Users
  const passwordHash = await bcrypt.hash('admin123', 10);
  await prisma.user.createMany({
    data: [
      { email: 'manager@fleet.com', password: passwordHash, role: 'manager' },
      { email: 'dispatcher@fleet.com', password: passwordHash, role: 'dispatcher' },
    ],
    skipDuplicates: true,
  });

  // Vehicles
  await prisma.vehicle.createMany({
    data: [
      { name: 'Truck Alpha', model: 'Volvo FH', licensePlate: 'TRK-001', type: 'Truck', maxCapacity: 12000, odometer: 50000, status: 'Available', acquisitionCost: 80000 },
      { name: 'Van Beta', model: 'Ford Transit', licensePlate: 'VAN-002', type: 'Van', maxCapacity: 3000, odometer: 20000, status: 'On Trip', acquisitionCost: 35000 },
      { name: 'Bike Gamma', model: 'Honda CB', licensePlate: 'BIK-003', type: 'Bike', maxCapacity: 200, odometer: 8000, status: 'In Shop', acquisitionCost: 2000 },
      { name: 'Truck Delta', model: 'MAN TGX', licensePlate: 'TRK-004', type: 'Truck', maxCapacity: 15000, odometer: 70000, status: 'Retired', acquisitionCost: 90000 },
      { name: 'Van Epsilon', model: 'Mercedes Sprinter', licensePlate: 'VAN-005', type: 'Van', maxCapacity: 3500, odometer: 15000, status: 'Available', acquisitionCost: 40000 },
    ],
    skipDuplicates: true,
  });

  // Drivers
  await prisma.driver.createMany({
    data: [
      { name: 'John Doe', licenseNumber: 'D12345', licenseExpiry: new Date('2027-05-01'), licenseCategory: 'Truck', status: 'On Duty', safetyScore: 95, tripsCompleted: 10, tripsTotal: 12 },
      { name: 'Jane Smith', licenseNumber: 'D54321', licenseExpiry: new Date('2024-01-01'), licenseCategory: 'Van', status: 'Off Duty', safetyScore: 100, tripsCompleted: 5, tripsTotal: 5 },
      { name: 'Carlos Ruiz', licenseNumber: 'D67890', licenseExpiry: new Date('2028-09-15'), licenseCategory: 'Bike', status: 'Suspended', safetyScore: 80, tripsCompleted: 2, tripsTotal: 3 },
      { name: 'Emily Clark', licenseNumber: 'D09876', licenseExpiry: new Date('2029-12-31'), licenseCategory: 'Truck', status: 'Off Duty', safetyScore: 100, tripsCompleted: 7, tripsTotal: 8 },
    ],
    skipDuplicates: true,
  });

  // Trips
  await prisma.trip.createMany({
    data: [
      { vehicleId: 1, driverId: 1, cargoWeight: 10000, origin: 'Warehouse A', destination: 'City X', estimatedFuel: 300, status: 'Draft', startOdometer: 50000, endOdometer: 50000, revenue: 5000 },
      { vehicleId: 2, driverId: 2, cargoWeight: 2500, origin: 'Warehouse B', destination: 'City Y', estimatedFuel: 120, status: 'Dispatched', startOdometer: 20000, endOdometer: 20000, revenue: 2000 },
      { vehicleId: 3, driverId: 3, cargoWeight: 150, origin: 'Warehouse C', destination: 'City Z', estimatedFuel: 10, status: 'Completed', startOdometer: 8000, endOdometer: 8200, revenue: 300 },
      { vehicleId: 4, driverId: 4, cargoWeight: 12000, origin: 'Warehouse D', destination: 'City W', estimatedFuel: 350, status: 'Cancelled', startOdometer: 70000, endOdometer: 70000, revenue: 0 },
      { vehicleId: 5, driverId: 1, cargoWeight: 3000, origin: 'Warehouse E', destination: 'City V', estimatedFuel: 100, status: 'Draft', startOdometer: 15000, endOdometer: 15000, revenue: 1500 },
    ],
    skipDuplicates: true,
  });

  // Maintenance
  await prisma.maintenance.createMany({
    data: [
      { vehicleId: 1, serviceType: 'Oil Change', cost: 200, date: new Date('2025-12-01'), notes: 'Routine service' },
      { vehicleId: 3, serviceType: 'Engine Repair', cost: 1200, date: new Date('2026-01-15'), notes: 'Engine issue' },
      { vehicleId: 2, serviceType: 'Tire Change', cost: 400, date: new Date('2026-02-10'), notes: 'Front tires replaced' },
    ],
    skipDuplicates: true,
  });

  // Fuel Logs
  await prisma.fuelLog.createMany({
    data: [
      { vehicleId: 1, tripId: 1, liters: 100, cost: 150, date: new Date('2026-02-01') },
      { vehicleId: 2, tripId: 2, liters: 50, cost: 80, date: new Date('2026-02-05') },
      { vehicleId: 3, tripId: 3, liters: 10, cost: 15, date: new Date('2026-02-07') },
      { vehicleId: 4, tripId: 4, liters: 120, cost: 180, date: new Date('2026-02-09') },
      { vehicleId: 5, tripId: 5, liters: 60, cost: 90, date: new Date('2026-02-11') },
    ],
    skipDuplicates: true,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
