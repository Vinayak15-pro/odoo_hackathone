-- Users
INSERT INTO users (email, password, role) VALUES
  ('manager@fleet.com', '$2b$10$Q9QwQwQwQwQwQwQwQwQwQeQwQwQwQwQwQwQwQwQwQwQwQwQwQw', 'manager'),
  ('dispatcher@fleet.com', '$2b$10$Q9QwQwQwQwQwQwQwQwQwQeQwQwQwQwQwQwQwQwQwQwQwQwQwQw', 'dispatcher');

-- Vehicles
INSERT INTO vehicles (name, model, license_plate, type, max_capacity, odometer, status, acquisition_cost) VALUES
  ('Truck Alpha', 'Volvo FH', 'TRK-001', 'Truck', 12000, 50000, 'Available', 80000),
  ('Van Beta', 'Ford Transit', 'VAN-002', 'Van', 3000, 20000, 'On Trip', 35000),
  ('Bike Gamma', 'Honda CB', 'BIK-003', 'Bike', 200, 8000, 'In Shop', 2000),
  ('Truck Delta', 'MAN TGX', 'TRK-004', 'Truck', 15000, 70000, 'Retired', 90000),
  ('Van Epsilon', 'Mercedes Sprinter', 'VAN-005', 'Van', 3500, 15000, 'Available', 40000);

-- Drivers
INSERT INTO drivers (name, license_number, license_expiry, license_category, status, safety_score, trips_completed, trips_total) VALUES
  ('John Doe', 'D12345', '2027-05-01', 'Truck', 'On Duty', 95, 10, 12),
  ('Jane Smith', 'D54321', '2024-01-01', 'Van', 'Off Duty', 100, 5, 5),
  ('Carlos Ruiz', 'D67890', '2028-09-15', 'Bike', 'Suspended', 80, 2, 3),
  ('Emily Clark', 'D09876', '2029-12-31', 'Truck', 'Off Duty', 100, 7, 8);

-- Trips
INSERT INTO trips (vehicle_id, driver_id, cargo_weight, origin, destination, estimated_fuel, status, start_odometer, end_odometer, revenue) VALUES
  (1, 1, 10000, 'Warehouse A', 'City X', 300, 'Draft', 50000, 50000, 5000),
  (2, 2, 2500, 'Warehouse B', 'City Y', 120, 'Dispatched', 20000, 20000, 2000),
  (3, 3, 150, 'Warehouse C', 'City Z', 10, 'Completed', 8000, 8200, 300),
  (4, 4, 12000, 'Warehouse D', 'City W', 350, 'Cancelled', 70000, 70000, 0),
  (5, 1, 3000, 'Warehouse E', 'City V', 100, 'Draft', 15000, 15000, 1500);

-- Maintenance
INSERT INTO maintenance (vehicle_id, service_type, cost, date, notes) VALUES
  (1, 'Oil Change', 200, '2025-12-01', 'Routine service'),
  (3, 'Engine Repair', 1200, '2026-01-15', 'Engine issue'),
  (2, 'Tire Change', 400, '2026-02-10', 'Front tires replaced');

-- Fuel Logs
INSERT INTO fuel_logs (vehicle_id, trip_id, liters, cost, date) VALUES
  (1, 1, 100, 150, '2026-02-01'),
  (2, 2, 50, 80, '2026-02-05'),
  (3, 3, 10, 15, '2026-02-07'),
  (4, 4, 120, 180, '2026-02-09'),
  (5, 5, 60, 90, '2026-02-11');
