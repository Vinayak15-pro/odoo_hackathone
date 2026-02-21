import express from 'express';
import pool from '../db.js';
const router = express.Router();

// GET /api/vehicles - list all vehicles
router.get('/', async (req, res) => {
	try {
		const result = await pool.query('SELECT * FROM "Vehicle" ORDER BY id');
		res.json({ success: true, data: result.rows, message: '' });
	} catch (e) {
		console.error('Error fetching vehicles:', e);
		res.json({ success: false, data: {}, message: 'Failed to fetch vehicles' });
	}
});

// POST /api/vehicles - add new vehicle
router.post('/', async (req, res) => {
	const { name, model, license_plate, type, max_capacity, odometer, acquisition_cost } = req.body;
	if (!name || !model || !license_plate || !type || !max_capacity) {
		return res.json({ success: false, data: {}, message: 'All fields required' });
	}
	try {
		const insert = await pool.query(
			`INSERT INTO "Vehicle" (name, model, license_plate, type, max_capacity, odometer, acquisition_cost)
			 VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
			[name, model, license_plate, type, max_capacity, odometer || 0, acquisition_cost || 0]
		);
		res.json({ success: true, data: insert.rows[0], message: 'Vehicle added' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to add vehicle' });
	}
});

// PUT /api/vehicles/:id - update vehicle
router.put('/:id', async (req, res) => {
	const { id } = req.params;
	const { name, model, license_plate, type, max_capacity, odometer, acquisition_cost, status } = req.body;
	try {
		const update = await pool.query(
			`UPDATE "Vehicle" SET name=$1, model=$2, license_plate=$3, type=$4, max_capacity=$5, odometer=$6, acquisition_cost=$7, status=$8 WHERE id=$9 RETURNING *`,
			[name, model, license_plate, type, max_capacity, odometer, acquisition_cost, status, id]
		);
		res.json({ success: true, data: update.rows[0], message: 'Vehicle updated' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to update vehicle' });
	}
});

// DELETE /api/vehicles/:id - delete vehicle
router.delete('/:id', async (req, res) => {
	const { id } = req.params;
	try {
		await pool.query('DELETE FROM "Vehicle" WHERE id = $1', [id]);
		res.json({ success: true, data: {}, message: 'Vehicle deleted' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to delete vehicle' });
	}
});

// PATCH /api/vehicles/:id/status - update status manually
router.patch('/:id/status', async (req, res) => {
	const { id } = req.params;
	const { status } = req.body;
	try {
		const update = await pool.query('UPDATE "Vehicle" SET status=$1 WHERE id=$2 RETURNING *', [status, id]);
		res.json({ success: true, data: update.rows[0], message: 'Status updated' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to update status' });
	}
});

export default router;
