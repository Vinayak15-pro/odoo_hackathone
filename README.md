# 🚛 FleetFlow
### Modular Fleet & Logistics Management System

## Features
- Vehicle Registry & Asset Management
- Trip Dispatching with cargo validation
- Driver Safety & License Compliance
- Maintenance Tracking with auto status updates
- Fuel & Expense Logging
- Operational Analytics & Financial Reports

## Tech Stack
- Frontend: React + Vite + Tailwind CSS + Recharts
- Backend: Node.js + Express
- Database: PostgreSQL (local)
- Auth: JWT + bcrypt

## Quick Start

### Frontend
cd client
npm install
npm run dev
Runs on: http://localhost:5173

### Backend
cd server
npm install
node index.js
Runs on: http://localhost:5000

### Database Setup
1. Install PostgreSQL 16
2. Create database: fleetflow
3. Update server/.env with your password
4. Run: node server/db/init.js

## Demo Credentials
Manager:    manager@fleet.com / admin123
Dispatcher: dispatcher@fleet.com / admin123

## Pages
1. Login & Authentication
2. Command Center Dashboard
3. Vehicle Registry
4. Trip Dispatcher
5. Maintenance Logs
6. Expense & Fuel Logs
7. Driver Profiles
8. Analytics & Reports
