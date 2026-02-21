import express from 'express';
import pool from '../db.js';
const router = express.Router();

// GET /api/maintenance - list all maintenance logs
router.get('/', async (req, res) => {
	try {
		const result = await pool.query('SELECT * FROM "Maintenance" ORDER BY id');
		res.json({ success: true, data: result.rows, message: '' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to fetch maintenance logs' });
	}
});

// POST /api/maintenance - add new maintenance log
router.post('/', async (req, res) => {
	const { vehicle_id, description, date, cost, status } = req.body;
	if (!vehicle_id || !description || !date) {
		return res.json({ success: false, data: {}, message: 'All fields required' });
	}
	try {
		// Set vehicle status to maintenance
		await pool.query('UPDATE "Vehicle" SET status=$1 WHERE id=$2', ['maintenance', vehicle_id]);
		const insert = await pool.query(
			`INSERT INTO "Maintenance" (vehicle_id, description, date, cost, status)
			 VALUES ($1, $2, $3, $4, $5) RETURNING *`,
			[vehicle_id, description, date, cost || 0, status || 'scheduled']
		);
		res.json({ success: true, data: insert.rows[0], message: 'Maintenance log added' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to add maintenance log' });
	}
});

// PUT /api/maintenance/:id - update maintenance log
router.put('/:id', async (req, res) => {
	const { id } = req.params;
	const { vehicle_id, description, date, cost, status } = req.body;
	try {
		const update = await pool.query(
			`UPDATE "Maintenance" SET vehicle_id=$1, description=$2, date=$3, cost=$4, status=$5 WHERE id=$6 RETURNING *`,
			[vehicle_id, description, date, cost, status, id]
		);
		res.json({ success: true, data: update.rows[0], message: 'Maintenance log updated' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to update maintenance log' });
	}
});

// PATCH /api/maintenance/:id/complete - mark maintenance as completed, set vehicle available
router.patch('/:id/complete', async (req, res) => {
	const { id } = req.params;
	try {
		// Mark maintenance completed
		const maint = await pool.query('UPDATE "Maintenance" SET status=$1 WHERE id=$2 RETURNING *', ['completed', id]);
		if (!maint.rows[0]) return res.json({ success: false, data: {}, message: 'Maintenance not found' });
		// Set vehicle available
		await pool.query('UPDATE "Vehicle" SET status=$1 WHERE id=$2', ['available', maint.rows[0].vehicle_id]);
		res.json({ success: true, data: maint.rows[0], message: 'Maintenance completed' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to complete maintenance' });
	}
});

// DELETE /api/maintenance/:id - delete maintenance log
router.delete('/:id', async (req, res) => {
	const { id } = req.params;
	try {
		await pool.query('DELETE FROM "Maintenance" WHERE id = $1', [id]);
		res.json({ success: true, data: {}, message: 'Maintenance log deleted' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to delete maintenance log' });
	}
});

export default router;
