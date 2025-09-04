import express from 'express';
import { body, param, validationResult } from 'express-validator';
import { db } from '../db.js';

const router = express.Router();

function handleValidation(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
}

router.get('/', (req, res) => {
  const employees = db.prepare('SELECT * FROM employees ORDER BY id DESC').all();
  return res.json(employees);
});

router.get(
  '/:id',
  [param('id').isInt({ min: 1 }).toInt()],
  (req, res) => {
    const invalid = handleValidation(req, res);
    if (invalid) return;
    const { id } = req.params;
    const employee = db.prepare('SELECT * FROM employees WHERE id = ?').get(id);
    if (!employee) return res.status(404).json({ error: 'Employee not found' });
    return res.json(employee);
  }
);

router.post(
  '/',
  [
    body('first_name').isString().trim().notEmpty(),
    body('last_name').isString().trim().notEmpty(),
    body('email').isEmail(),
    body('phone').optional({ nullable: true }).isString().trim().isLength({ min: 7, max: 20 }),
    body('position').optional({ nullable: true }).isString().trim().isLength({ max: 100 }),
    body('salary').optional({ nullable: true }).isFloat({ min: 0 }).toFloat()
  ],
  (req, res) => {
    const invalid = handleValidation(req, res);
    if (invalid) return;
    const { first_name, last_name, email, phone = null, position = null, salary = null } = req.body;
    try {
      const stmt = db.prepare(
        'INSERT INTO employees (first_name, last_name, email, phone, position, salary) VALUES (?, ?, ?, ?, ?, ?)'
      );
      const result = stmt.run(first_name, last_name, email, phone, position, salary);
      const created = db.prepare('SELECT * FROM employees WHERE id = ?').get(result.lastInsertRowid);
      return res.status(201).json(created);
    } catch (err) {
      if (String(err).includes('UNIQUE constraint failed: employees.email')) {
        return res.status(409).json({ error: 'Email already exists' });
      }
      return res.status(500).json({ error: 'Failed to create employee' });
    }
  }
);

router.put(
  '/:id',
  [
    param('id').isInt({ min: 1 }).toInt(),
    body('first_name').optional().isString().trim().notEmpty(),
    body('last_name').optional().isString().trim().notEmpty(),
    body('email').optional().isEmail(),
    body('phone').optional({ nullable: true }).isString().trim().isLength({ min: 7, max: 20 }),
    body('position').optional({ nullable: true }).isString().trim().isLength({ max: 100 }),
    body('salary').optional({ nullable: true }).isFloat({ min: 0 }).toFloat()
  ],
  (req, res) => {
    const invalid = handleValidation(req, res);
    if (invalid) return;
    const { id } = req.params;

    const existing = db.prepare('SELECT * FROM employees WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ error: 'Employee not found' });

    const updated = {
      first_name: req.body.first_name ?? existing.first_name,
      last_name: req.body.last_name ?? existing.last_name,
      email: req.body.email ?? existing.email,
      phone: req.body.phone === undefined ? existing.phone : req.body.phone,
      position: req.body.position === undefined ? existing.position : req.body.position,
      salary: req.body.salary === undefined ? existing.salary : req.body.salary
    };

    try {
      db.prepare(
        `UPDATE employees
         SET first_name = ?, last_name = ?, email = ?, phone = ?, position = ?, salary = ?
         WHERE id = ?`
      ).run(
        updated.first_name,
        updated.last_name,
        updated.email,
        updated.phone,
        updated.position,
        updated.salary,
        id
      );
      const after = db.prepare('SELECT * FROM employees WHERE id = ?').get(id);
      return res.json(after);
    } catch (err) {
      if (String(err).includes('UNIQUE constraint failed: employees.email')) {
        return res.status(409).json({ error: 'Email already exists' });
      }
      return res.status(500).json({ error: 'Failed to update employee' });
    }
  }
);

router.delete(
  '/:id',
  [param('id').isInt({ min: 1 }).toInt()],
  (req, res) => {
    const invalid = handleValidation(req, res);
    if (invalid) return;
    const { id } = req.params;
    const info = db.prepare('DELETE FROM employees WHERE id = ?').run(id);
    if (info.changes === 0) return res.status(404).json({ error: 'Employee not found' });
    return res.status(204).send();
  }
);

export default router;

