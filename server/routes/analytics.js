import express from 'express';
import pool from '../db.js';
const router = express.Router();

// GET /api/analytics/kpis - summary KPIs
router.get('/kpis', async (req, res) => {
	try {
		const [vehicleCount, driverCount, tripCount, maintenanceCount, fuelTotal] = await Promise.all([
			pool.query('SELECT COUNT(*) FROM "Vehicle"'),
			pool.query('SELECT COUNT(*) FROM "Driver"'),
			pool.query('SELECT COUNT(*) FROM "Trip"'),
			pool.query('SELECT COUNT(*) FROM "Maintenance"'),
			pool.query('SELECT COALESCE(SUM(liters),0) FROM "FuelLog"')
		]);
		res.json({
			success: true,
			data: {
				vehicles: Number(vehicleCount.rows[0].count),
				drivers: Number(driverCount.rows[0].count),
				trips: Number(tripCount.rows[0].count),
				maintenance: Number(maintenanceCount.rows[0].count),
				fuel_spent: Number(fuelTotal.rows[0].coalesce)
			},
			message: ''
		});
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to fetch KPIs' });
	}
});

// GET /api/analytics/vehicle-utilization - vehicle usage summary
router.get('/vehicle-utilization', async (req, res) => {
	try {
		const result = await pool.query(
			`SELECT v.id, v.name, COUNT(t.id) as trip_count, COALESCE(SUM(t.distance),0) as total_distance
			 FROM "Vehicle" v
			 LEFT JOIN "Trip" t ON v.id = t.vehicle_id
			 GROUP BY v.id, v.name
			 ORDER BY v.id`
		);
		res.json({ success: true, data: result.rows, message: '' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to fetch vehicle utilization' });
	}
});

// GET /api/analytics/driver-performance - driver trip summary
router.get('/driver-performance', async (req, res) => {
	try {
		const result = await pool.query(
			`SELECT d.id, d.name, COUNT(t.id) as trip_count, COALESCE(SUM(t.distance),0) as total_distance
			 FROM "Driver" d
			 LEFT JOIN "Trip" t ON d.id = t.driver_id
			 GROUP BY d.id, d.name
			 ORDER BY d.id`
		);
		res.json({ success: true, data: result.rows, message: '' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to fetch driver performance' });
	}
});

// GET /api/analytics/expenses-summary - total expenses by type
router.get('/expenses-summary', async (req, res) => {
	try {
		const result = await pool.query(
			`SELECT 'fuel' as type, COALESCE(SUM(liters),0) as total
			 FROM "FuelLog"`
		);
		res.json({ success: true, data: result.rows, message: '' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to fetch expenses summary' });
	}
});

export default router;
