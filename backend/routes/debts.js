import express from 'express';
import db from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Debt:
 *       type: object
 *       required:
 *         - name
 *         - debt_amount
 *         - category
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           description: Unique debt identifier
 *         user_id:
 *           type: string
 *           format: uuid
 *           description: User who owns this debt
 *         name:
 *           type: string
 *           maxLength: 100
 *           description: Name or description of the debt
 *         debt_amount:
 *           type: number
 *           format: decimal
 *           description: Original debt amount
 *         total_discount:
 *           type: number
 *           format: decimal
 *           default: 0.00
 *           description: Total discount applied
 *         amount_paid:
 *           type: number
 *           format: decimal
 *           default: 0.00
 *           description: Total amount paid so far
 *         date_created:
 *           type: string
 *           format: date
 *           description: Date when debt was created
 *         due_date:
 *           type: string
 *           format: date
 *           nullable: true
 *           description: Due date for the debt
 *         status:
 *           type: string
 *           enum: [active, paid, overdue, cancelled]
 *           default: active
 *           description: Current status of the debt
 *         category:
 *           type: string
 *           maxLength: 50
 *           description: Category of the debt
 *         interest_rate:
 *           type: number
 *           format: decimal
 *           default: 0.00
 *           description: Interest rate percentage
 *         notes:
 *           type: string
 *           description: Additional notes about the debt
 *         created_at:
 *           type: string
 *           format: date-time
 *           description: Record creation timestamp
 *         updated_at:
 *           type: string
 *           format: date-time
 *           description: Last update timestamp
 *     DebtCreate:
 *       type: object
 *       required:
 *         - name
 *         - debt_amount
 *         - category
 *       properties:
 *         name:
 *           type: string
 *           maxLength: 100
 *           description: Name or description of the debt
 *         debt_amount:
 *           type: number
 *           format: decimal
 *           description: Original debt amount
 *         amount_paid:
 *           type: number
 *           format: decimal
 *           default: 0
 *           description: Initial amount paid
 *         interest_rate:
 *           type: number
 *           format: decimal
 *           default: 0
 *           description: Interest rate percentage
 *         category:
 *           type: string
 *           maxLength: 50
 *           description: Category of the debt
 *         status:
 *           type: string
 *           enum: [active, paid, overdue, cancelled]
 *           default: active
 *           description: Initial status of the debt
 *         date_created:
 *           type: string
 *           format: date
 *           description: Date when debt was created
 *         notes:
 *           type: string
 *           description: Additional notes about the debt
 *     DebtUpdate:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *           maxLength: 100
 *           description: Name or description of the debt
 *         debt_amount:
 *           type: number
 *           format: decimal
 *           description: Original debt amount
 *         amount_paid:
 *           type: number
 *           format: decimal
 *           description: Total amount paid so far
 *         interest_rate:
 *           type: number
 *           format: decimal
 *           description: Interest rate percentage
 *         category:
 *           type: string
 *           maxLength: 50
 *           description: Category of the debt
 *         status:
 *           type: string
 *           enum: [active, paid, overdue, cancelled]
 *           description: Current status of the debt
 *         date_created:
 *           type: string
 *           format: date
 *           description: Date when debt was created
 *         notes:
 *           type: string
 *           description: Additional notes about the debt
 */

/**
 * @swagger
 * /api/debts:
 *   get:
 *     summary: Get all debts for the authenticated user
 *     tags: [Debts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by debt category
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, paid, overdue, cancelled]
 *         description: Filter by debt status
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in debt name and notes
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Number of debts to return
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Number of debts to skip
 *     responses:
 *       200:
 *         description: List of debts retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 debts:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Debt'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       500:
 *         description: Internal server error
 *   post:
 *     summary: Create a new debt
 *     tags: [Debts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/DebtCreate'
 *     responses:
 *       201:
 *         description: Debt created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 debt:
 *                   $ref: '#/components/schemas/Debt'
 *       400:
 *         description: Missing required fields
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       500:
 *         description: Internal server error
 */
router.get('/', authenticateToken, async (req, res) => {
  const userId = req.user.userId;
  const { category, status, search, limit = 20, offset = 0 } = req.query;

  let query = 'SELECT * FROM debts WHERE user_id = $1';
  const params = [userId];
  let paramIndex = 2;

  if (category) {
    query += ` AND category = $${paramIndex++}`;
    params.push(category);
  }
  if (status) {
    query += ` AND status = $${paramIndex++}`;
    params.push(status);
  }
  if (search) {
    query += ` AND (name ILIKE $${paramIndex} OR notes ILIKE $${paramIndex})`;
    params.push(`%${search}%`);
    paramIndex++;
  }

  query += ` ORDER BY date_created DESC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
  params.push(limit);
  params.push(offset);

  try {
    const result = await db.query(query, params);
    res.json({ debts: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  const userId = req.user.userId;
  const {
    name,
    debt_amount,
    amount_paid = 0,
    interest_rate = 0,
    category,
    status = 'active',
    date_created,
    notes
  } = req.body;

  if (!name || !debt_amount || !category) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const result = await db.query(
      `INSERT INTO debts (user_id, name, debt_amount, amount_paid, interest_rate, category, status, date_created, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [userId, name, debt_amount, amount_paid, interest_rate, category, status, date_created || new Date(), notes]
    );
    res.status(201).json({ debt: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /api/debts/{id}:
 *   get:
 *     summary: Get a specific debt by ID
 *     tags: [Debts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Debt ID
 *     responses:
 *       200:
 *         description: Debt retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 debt:
 *                   $ref: '#/components/schemas/Debt'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       404:
 *         description: Debt not found
 *       500:
 *         description: Internal server error
 *   put:
 *     summary: Update a specific debt
 *     tags: [Debts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Debt ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/DebtUpdate'
 *     responses:
 *       200:
 *         description: Debt updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 debt:
 *                   $ref: '#/components/schemas/Debt'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       404:
 *         description: Debt not found or not authorized
 *       500:
 *         description: Internal server error
 *   delete:
 *     summary: Delete a specific debt
 *     tags: [Debts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Debt ID
 *     responses:
 *       200:
 *         description: Debt deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Debt deleted successfully"
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       404:
 *         description: Debt not found or not authorized
 *       500:
 *         description: Internal server error
 */
router.get('/:id', authenticateToken, async (req, res) => {
  const userId = req.user.userId;
  const debtId = req.params.id;

  try {
    const result = await db.query('SELECT * FROM debts WHERE id = $1 AND user_id = $2', [debtId, userId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Debt not found' });
    }
    res.json({ debt: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/:id', authenticateToken, async (req, res) => {
  const userId = req.user.userId;
  const debtId = req.params.id;
  const {
    name,
    debt_amount,
    amount_paid,
    interest_rate,
    category,
    status,
    date_created,
    notes
  } = req.body;

  try {
    const result = await db.query(
      `UPDATE debts SET
        name = COALESCE($1, name),
        debt_amount = COALESCE($2, debt_amount),
        amount_paid = COALESCE($3, amount_paid),
        interest_rate = COALESCE($4, interest_rate),
        category = COALESCE($5, category),
        status = COALESCE($6, status),
        date_created = COALESCE($7, date_created),
        notes = COALESCE($8, notes),
        updated_at = CURRENT_TIMESTAMP
       WHERE id = $9 AND user_id = $10
       RETURNING *`,
      [name, debt_amount, amount_paid, interest_rate, category, status, date_created, notes, debtId, userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Debt not found or not authorized' });
    }
    res.json({ debt: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  const userId = req.user.userId;
  const debtId = req.params.id;

  try {
    const result = await db.query('DELETE FROM debts WHERE id = $1 AND user_id = $2 RETURNING *', [debtId, userId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Debt not found or not authorized' });
    }
    res.json({ message: 'Debt deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
