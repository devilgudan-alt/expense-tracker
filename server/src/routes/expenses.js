const express = require('express');
const router = express.Router();
const db = require('../database');

// ─── GET ALL EXPENSES ───────────────────────────────────────────────────────
router.get('/', (req, res) => {
  try {
    const { category, startDate, endDate } = req.query;

    let query = 'SELECT * FROM expenses WHERE 1=1';
    const params = [];

    if (category && category !== 'All') {
      query += ' AND category = ?';
      params.push(category);
    }

    if (startDate) {
      query += ' AND date >= ?';
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND date <= ?';
      params.push(endDate);
    }

    query += ' ORDER BY date DESC, created_at DESC';

    const expenses = db.prepare(query).all(...params);

    res.json({
      success: true,
      data: expenses,
      count: expenses.length
    });
  } catch (error) {
    console.error('Error fetching expenses:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch expenses' });
  }
});

// ─── GET SUMMARY ─────────────────────────────────────────────────────────────
router.get('/summary/monthly', (req, res) => {
  try {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const monthPrefix = `${year}-${month}`;

    const totalThisMonth = db.prepare(`
      SELECT COALESCE(SUM(amount), 0) as total 
      FROM expenses 
      WHERE date LIKE ?
    `).get(`${monthPrefix}%`);

    const byCategory = db.prepare(`
      SELECT category, COALESCE(SUM(amount), 0) as total, COUNT(*) as count
      FROM expenses 
      WHERE date LIKE ?
      GROUP BY category
      ORDER BY total DESC
    `).all(`${monthPrefix}%`);

    const highestExpense = db.prepare(`
      SELECT * FROM expenses 
      WHERE date LIKE ?
      ORDER BY amount DESC 
      LIMIT 1
    `).get(`${monthPrefix}%`);

    const allTimeByCategory = db.prepare(`
      SELECT category, COALESCE(SUM(amount), 0) as total, COUNT(*) as count
      FROM expenses 
      GROUP BY category
      ORDER BY total DESC
    `).all();

    res.json({
      success: true,
      data: {
        totalThisMonth: totalThisMonth.total,
        byCategory,
        highestExpense,
        allTimeByCategory
      }
    });
  } catch (error) {
    console.error('Error fetching summary:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch summary' });
  }
});

// ─── GET SINGLE EXPENSE ──────────────────────────────────────────────────────
router.get('/:id', (req, res) => {
  try {
    const expense = db.prepare('SELECT * FROM expenses WHERE id = ?').get(req.params.id);

    if (!expense) {
      return res.status(404).json({ success: false, error: 'Expense not found' });
    }

    res.json({ success: true, data: expense });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch expense' });
  }
});

// ─── CREATE EXPENSE ──────────────────────────────────────────────────────────
router.post('/', (req, res) => {
  try {
    const { amount, category, date, note = '' } = req.body;

    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      return res.status(400).json({ success: false, error: 'Amount must be a positive number' });
    }

    const validCategories = ['Food & Dining', 'Transport', 'Bills & Utilities', 'Entertainment', 'Shopping', 'Health', 'Other'];
    if (!category || !validCategories.includes(category)) {
      return res.status(400).json({ success: false, error: 'Valid category is required' });
    }

    if (!date) {
      return res.status(400).json({ success: false, error: 'Date is required' });
    }

    const today = new Date().toISOString().split('T')[0];
    if (date > today) {
      return res.status(400).json({ success: false, error: 'Date cannot be in the future' });
    }

    const stmt = db.prepare(`
      INSERT INTO expenses (amount, category, date, note)
      VALUES (?, ?, ?, ?)
    `);

    const result = stmt.run(Number(amount), category, date, note);
    const newExpense = db.prepare('SELECT * FROM expenses WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json({ success: true, data: newExpense });
  } catch (error) {
    console.error('Error creating expense:', error);
    res.status(500).json({ success: false, error: 'Failed to create expense' });
  }
});

// ─── UPDATE EXPENSE ──────────────────────────────────────────────────────────
router.put('/:id', (req, res) => {
  try {
    const { amount, category, date, note = '' } = req.body;
    const { id } = req.params;

    const existing = db.prepare('SELECT * FROM expenses WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Expense not found' });
    }

    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      return res.status(400).json({ success: false, error: 'Amount must be a positive number' });
    }

    const validCategories = ['Food & Dining', 'Transport', 'Bills & Utilities', 'Entertainment', 'Shopping', 'Health', 'Other'];
    if (!category || !validCategories.includes(category)) {
      return res.status(400).json({ success: false, error: 'Valid category is required' });
    }

    const today = new Date().toISOString().split('T')[0];
    if (date > today) {
      return res.status(400).json({ success: false, error: 'Date cannot be in the future' });
    }

    db.prepare(`
      UPDATE expenses 
      SET amount = ?, category = ?, date = ?, note = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(Number(amount), category, date, note, id);

    const updated = db.prepare('SELECT * FROM expenses WHERE id = ?').get(id);
    res.json({ success: true, data: updated });
  } catch (error) {
    console.error('Error updating expense:', error);
    res.status(500).json({ success: false, error: 'Failed to update expense' });
  }
});

// ─── DELETE EXPENSE ──────────────────────────────────────────────────────────
router.delete('/:id', (req, res) => {
  try {
    const existing = db.prepare('SELECT * FROM expenses WHERE id = ?').get(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Expense not found' });
    }

    db.prepare('DELETE FROM expenses WHERE id = ?').run(req.params.id);
    res.json({ success: true, message: 'Expense deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to delete expense' });
  }
});

module.exports = router;