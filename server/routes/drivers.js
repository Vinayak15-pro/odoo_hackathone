import express from 'express';
import pool from '../db.js';
const router = express.Router();

// GET /api/drivers - list all drivers
router.get('/', async (req, res) => {
	try {
		const result = await pool.query('SELECT * FROM "Driver" ORDER BY id');
		res.json({ success: true, data: result.rows, message: '' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to fetch drivers' });
	}
});

// POST /api/drivers - add new driver
router.post('/', async (req, res) => {
	const { name, license_number, phone, address, hire_date, status } = req.body;
	if (!name || !license_number || !phone) {
		return res.json({ success: false, data: {}, message: 'All fields required' });
	}
	try {
		const insert = await pool.query(
			`INSERT INTO "Driver" (name, license_number, phone, address, hire_date, status)
			 VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
			[name, license_number, phone, address || '', hire_date || new Date(), status || 'active']
		);
		res.json({ success: true, data: insert.rows[0], message: 'Driver added' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to add driver' });
	}
});

// PUT /api/drivers/:id - update driver
router.put('/:id', async (req, res) => {
	const { id } = req.params;
	const { name, license_number, phone, address, hire_date, status } = req.body;
	try {
		const update = await pool.query(
			`UPDATE "Driver" SET name=$1, license_number=$2, phone=$3, address=$4, hire_date=$5, status=$6 WHERE id=$7 RETURNING *`,
			[name, license_number, phone, address, hire_date, status, id]
		);
		res.json({ success: true, data: update.rows[0], message: 'Driver updated' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to update driver' });
	}
});

// DELETE /api/drivers/:id - delete driver
router.delete('/:id', async (req, res) => {
	const { id } = req.params;
	try {
		await pool.query('DELETE FROM "Driver" WHERE id = $1', [id]);
		res.json({ success: true, data: {}, message: 'Driver deleted' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to delete driver' });
	}
});

// PATCH /api/drivers/:id/status - update status manually
router.patch('/:id/status', async (req, res) => {
	const { id } = req.params;
	const { status } = req.body;
	try {
		const update = await pool.query('UPDATE "Driver" SET status=$1 WHERE id=$2 RETURNING *', [status, id]);
		res.json({ success: true, data: update.rows[0], message: 'Status updated' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to update status' });
	}
});

export default router;
