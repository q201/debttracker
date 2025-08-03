import express from 'express';
import db from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router({ mergeParams: true });

/**
 * @swagger
 * components:
 *   schemas:
 *     Payment:
 *       type: object
 *       required:
 *         - amount
 *         - payment_date
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           description: Unique payment identifier
 *         debt_id:
 *           type: string
 *           format: uuid
 *           description: ID of the debt this payment belongs to
 *         amount:
 *           type: number
 *           format: decimal
 *           description: Payment amount
 *         payment_date:
 *           type: string
 *           format: date
 *           description: Date when payment was made
 *         payment_method:
 *           type: string
 *           description: Method used for payment
 *         notes:
 *           type: string
 *           description: Additional notes about the payment
 *         created_at:
 *           type: string
 *           format: date-time
 *           description: Record creation timestamp
 *     PaymentCreate:
 *       type: object
 *       required:
 *         - amount
 *       properties:
 *         amount:
 *           type: number
 *           format: decimal
 *           description: Payment amount
 *         payment_date:
 *           type: string
 *           format: date
 *           description: Date when payment was made
 *         payment_method:
 *           type: string
 *           description: Method used for payment
 *         notes:
 *           type: string
 *           description: Additional notes about the payment
 */

/**
 * @swagger
 * /api/debts/{debtId}/payments:
 *   get:
 *     summary: Get payment history for a specific debt
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: debtId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Debt ID to get payments for
 *     responses:
 *       200:
 *         description: Payment history retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 payments:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Payment'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       404:
 *         description: Debt not found or not authorized
 *       500:
 *         description: Internal server error
 *   post:
 *     summary: Add a payment for a specific debt
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: debtId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Debt ID to add payment to
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PaymentCreate'
 *     responses:
 *       201:
 *         description: Payment added successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 payment:
 *                   $ref: '#/components/schemas/Payment'
 *       400:
 *         description: Amount is required
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       404:
 *         description: Debt not found or not authorized
 *       500:
 *         description: Internal server error
 */

// Get payment history for a debt
router.get('/:debtId/payments', authenticateToken, async (req, res) => {
  const userId = req.user.userId;
  const debtId = req.params.debtId;

  try {
    // Verify debt belongs to user
    const debtResult = await db.query('SELECT * FROM debts WHERE id = $1 AND user_id = $2', [debtId, userId]);
    if (debtResult.rows.length === 0) {
      return res.status(404).json({ error: 'Debt not found or not authorized' });
    }

    const paymentsResult = await db.query('SELECT * FROM payments WHERE debt_id = $1 ORDER BY payment_date DESC', [debtId]);
    res.json({ payments: paymentsResult.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add a payment for a debt
router.post('/:debtId/payments', authenticateToken, async (req, res) => {
  const userId = req.user.userId;
  const debtId = req.params.debtId;
  const { amount, payment_date, payment_method, notes } = req.body;

  if (!amount) {
    return res.status(400).json({ error: 'Amount is required' });
  }

  try {
    // Verify debt belongs to user
    const debtResult = await db.query('SELECT * FROM debts WHERE id = $1 AND user_id = $2', [debtId, userId]);
    if (debtResult.rows.length === 0) {
      return res.status(404).json({ error: 'Debt not found or not authorized' });
    }

    const result = await db.query(
      `INSERT INTO payments (debt_id, amount, payment_date, payment_method, notes)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [debtId, amount, payment_date || new Date(), payment_method, notes]
    );

    // Optionally update amount_paid in debts table
    const totalPaidResult = await db.query('SELECT SUM(amount) as total_paid FROM payments WHERE debt_id = $1', [debtId]);
    const totalPaid = totalPaidResult.rows[0].total_paid || 0;
    await db.query('UPDATE debts SET amount_paid = $1 WHERE id = $2', [totalPaid, debtId]);

    res.status(201).json({ payment: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
