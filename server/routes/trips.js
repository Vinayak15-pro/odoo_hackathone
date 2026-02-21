import express from 'express';
import pool from '../db.js';
const router = express.Router();

// GET /api/trips - list all trips
router.get('/', async (req, res) => {
	try {
		const result = await pool.query('SELECT * FROM "Trip" ORDER BY id');
		res.json({ success: true, data: result.rows, message: '' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to fetch trips' });
	}
});

// POST /api/trips - add new trip
router.post('/', async (req, res) => {
	const { vehicle_id, driver_id, start_location, end_location, start_time, end_time, distance, cargo, status } = req.body;
	if (!vehicle_id || !driver_id || !start_location || !end_location || !start_time) {
		return res.json({ success: false, data: {}, message: 'All fields required' });
	}
	try {
		// Check vehicle and driver are available
		const vq = await pool.query('SELECT status FROM "Vehicle" WHERE id=$1', [vehicle_id]);
		const dq = await pool.query('SELECT status FROM "Driver" WHERE id=$1', [driver_id]);
		if (!vq.rows[0] || vq.rows[0].status !== 'available') {
			return res.json({ success: false, data: {}, message: 'Vehicle not available' });
		}
		if (!dq.rows[0] || dq.rows[0].status !== 'active') {
			return res.json({ success: false, data: {}, message: 'Driver not available' });
		}
		// Insert trip
		const insert = await pool.query(
			`INSERT INTO "Trip" (vehicle_id, driver_id, start_location, end_location, start_time, end_time, distance, cargo, status)
			 VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
			[vehicle_id, driver_id, start_location, end_location, start_time, end_time, distance || 0, cargo || '', status || 'scheduled']
		);
		// Set vehicle and driver status
		await pool.query('UPDATE vehicles SET status=$1 WHERE id=$2', ['in_use', vehicle_id]);
		await pool.query('UPDATE drivers SET status=$1 WHERE id=$2', ['on_trip', driver_id]);
		res.json({ success: true, data: insert.rows[0], message: 'Trip created' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to create trip' });
	}
});

// PUT /api/trips/:id - update trip
router.put('/:id', async (req, res) => {
	const { id } = req.params;
	const { vehicle_id, driver_id, start_location, end_location, start_time, end_time, distance, cargo, status } = req.body;
	try {
		const update = await pool.query(
			`UPDATE "Trip" SET vehicle_id=$1, driver_id=$2, start_location=$3, end_location=$4, start_time=$5, end_time=$6, distance=$7, cargo=$8, status=$9 WHERE id=$10 RETURNING *`,
			[vehicle_id, driver_id, start_location, end_location, start_time, end_time, distance, cargo, status, id]
		);
		res.json({ success: true, data: update.rows[0], message: 'Trip updated' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to update trip' });
	}
});

// PATCH /api/trips/:id/complete - mark trip as completed, update vehicle/driver status
router.patch('/:id/complete', async (req, res) => {
	const { id } = req.params;
	try {
		// Mark trip completed
		const trip = await pool.query('UPDATE "Trip" SET status=$1 WHERE id=$2 RETURNING *', ['completed', id]);
		if (!trip.rows[0]) return res.json({ success: false, data: {}, message: 'Trip not found' });
		// Set vehicle and driver available
		await pool.query('UPDATE "Vehicle" SET status=$1 WHERE id=$2', ['available', trip.rows[0].vehicle_id]);
		await pool.query('UPDATE "Driver" SET status=$1 WHERE id=$2', ['active', trip.rows[0].driver_id]);
		res.json({ success: true, data: trip.rows[0], message: 'Trip completed' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to complete trip' });
	}
});

// DELETE /api/trips/:id - delete trip
router.delete('/:id', async (req, res) => {
	const { id } = req.params;
	try {
		await pool.query('DELETE FROM "Trip" WHERE id = $1', [id]);
		res.json({ success: true, data: {}, message: 'Trip deleted' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to delete trip' });
	}
});

export default router;
