-- Users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(32) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Vehicles table
CREATE TABLE IF NOT EXISTS vehicles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  model VARCHAR(255) NOT NULL,
  license_plate VARCHAR(64) UNIQUE NOT NULL,
  type VARCHAR(32) NOT NULL,
  max_capacity FLOAT NOT NULL,
  odometer FLOAT DEFAULT 0,
  status VARCHAR(32) DEFAULT 'Available',
  acquisition_cost FLOAT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Drivers table
CREATE TABLE IF NOT EXISTS drivers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  license_number VARCHAR(64) UNIQUE NOT NULL,
  license_expiry DATE NOT NULL,
  license_category VARCHAR(32) NOT NULL,
  status VARCHAR(32) DEFAULT 'Off Duty',
  safety_score FLOAT DEFAULT 100,
  trips_completed INT DEFAULT 0,
  trips_total INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Trips table
CREATE TABLE IF NOT EXISTS trips (
  id SERIAL PRIMARY KEY,
  vehicle_id INT REFERENCES vehicles(id),
  driver_id INT REFERENCES drivers(id),
  cargo_weight FLOAT NOT NULL,
  origin VARCHAR(255) NOT NULL,
  destination VARCHAR(255) NOT NULL,
  estimated_fuel FLOAT DEFAULT 0,
  status VARCHAR(32) DEFAULT 'Draft',
  start_odometer FLOAT DEFAULT 0,
  end_odometer FLOAT DEFAULT 0,
  revenue FLOAT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Maintenance table
CREATE TABLE IF NOT EXISTS maintenance (
  id SERIAL PRIMARY KEY,
  vehicle_id INT REFERENCES vehicles(id),
  service_type VARCHAR(255) NOT NULL,
  cost FLOAT NOT NULL,
  date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Fuel Logs table
CREATE TABLE IF NOT EXISTS fuel_logs (
  id SERIAL PRIMARY KEY,
  vehicle_id INT REFERENCES vehicles(id),
  trip_id INT REFERENCES trips(id),
  liters FLOAT NOT NULL,
  cost FLOAT NOT NULL,
  date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
