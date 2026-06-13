const express = require('express');
const router = express.Router();
const db = require('../database');

// GET all budgets
router.get('/', (req, res) => {
  try {
    const budgets = db.prepare('SELECT * FROM budgets ORDER BY category').all();
    res.json({ success: true, data: budgets });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch budgets' });
  }
});

// CREATE or UPDATE budget for a category
router.post('/', (req, res) => {
  try {
    const { category, amount } = req.body;

    if (!category) {
      return res.status(400).json({ success: false, error: 'Category is required' });
    }

    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      return res.status(400).json({ success: false, error: 'Amount must be a positive number' });
    }

    const stmt = db.prepare(`
      INSERT INTO budgets (category, amount, updated_at)
      VALUES (?, ?, datetime('now'))
      ON CONFLICT(category) DO UPDATE SET
        amount = excluded.amount,
        updated_at = datetime('now')
    `);

    stmt.run(category, Number(amount));
    const budget = db.prepare('SELECT * FROM budgets WHERE category = ?').get(category);

    res.json({ success: true, data: budget });
  } catch (error) {
    console.error('Error saving budget:', error);
    res.status(500).json({ success: false, error: 'Failed to save budget' });
  }
});

// DELETE budget
router.delete('/:category', (req, res) => {
  try {
    db.prepare('DELETE FROM budgets WHERE category = ?').run(req.params.category);
    res.json({ success: true, message: 'Budget deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to delete budget' });
  }
});

module.exports = router;