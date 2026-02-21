import express from 'express';
import pool from '../db.js';
const router = express.Router();

// GET /api/expenses - list all fuel/expense logs
router.get('/', async (req, res) => {
	try {
		const result = await pool.query('SELECT * FROM "FuelLog" ORDER BY id');
		res.json({ success: true, data: result.rows, message: '' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to fetch expenses' });
	}
});

// POST /api/expenses - add new fuel/expense log
router.post('/', async (req, res) => {
	const { vehicle_id, date, amount, type, notes } = req.body;
	if (!vehicle_id || !date || !amount || !type) {
		return res.json({ success: false, data: {}, message: 'All fields required' });
	}
	try {
		const insert = await pool.query(
			`INSERT INTO "FuelLog" (vehicle_id, date, amount, type, notes)
			 VALUES ($1, $2, $3, $4, $5) RETURNING *`,
			[vehicle_id, date, amount, type, notes || '']
		);
		res.json({ success: true, data: insert.rows[0], message: 'Expense log added' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to add expense log' });
	}
});

// PUT /api/expenses/:id - update expense log
router.put('/:id', async (req, res) => {
	const { id } = req.params;
	const { vehicle_id, date, amount, type, notes } = req.body;
	try {
		const update = await pool.query(
			`UPDATE "FuelLog" SET vehicle_id=$1, date=$2, amount=$3, type=$4, notes=$5 WHERE id=$6 RETURNING *`,
			[vehicle_id, date, amount, type, notes, id]
		);
		res.json({ success: true, data: update.rows[0], message: 'Expense log updated' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to update expense log' });
	}
});

// DELETE /api/expenses/:id - delete expense log
router.delete('/:id', async (req, res) => {
	const { id } = req.params;
	try {
		await pool.query('DELETE FROM "FuelLog" WHERE id = $1', [id]);
		res.json({ success: true, data: {}, message: 'Expense log deleted' });
	} catch (e) {
		res.json({ success: false, data: {}, message: 'Failed to delete expense log' });
	}
});

export default router;
