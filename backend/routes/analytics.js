import express from 'express';
import db from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     DashboardStats:
 *       type: object
 *       properties:
 *         totalDebts:
 *           type: integer
 *           description: Total number of debts for the user
 *         totalAmount:
 *           type: number
 *           format: decimal
 *           description: Total original debt amount
 *         totalPaid:
 *           type: number
 *           format: decimal
 *           description: Total amount paid so far
 *         totalRemaining:
 *           type: number
 *           format: decimal
 *           description: Total remaining debt amount
 *     ReportResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           description: Status message about report generation
 */

/**
 * @swagger
 * /api/analytics/dashboard:
 *   get:
 *     summary: Get dashboard statistics for the authenticated user
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DashboardStats'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       500:
 *         description: Internal server error
 */
router.get('/dashboard', authenticateToken, async (req, res) => {
  const userId = req.user.userId;

  try {
    const totalDebtsResult = await db.query('SELECT COUNT(*) FROM debts WHERE user_id = $1', [userId]);
    const totalAmountResult = await db.query('SELECT COALESCE(SUM(debt_amount), 0) FROM debts WHERE user_id = $1', [userId]);
    const totalPaidResult = await db.query('SELECT COALESCE(SUM(amount_paid), 0) FROM debts WHERE user_id = $1', [userId]);
    const totalRemainingResult = await db.query('SELECT COALESCE(SUM(debt_amount - amount_paid), 0) FROM debts WHERE user_id = $1', [userId]);

    res.json({
      totalDebts: parseInt(totalDebtsResult.rows[0].count, 10),
      totalAmount: parseFloat(totalAmountResult.rows[0].coalesce),
      totalPaid: parseFloat(totalPaidResult.rows[0].coalesce),
      totalRemaining: parseFloat(totalRemainingResult.rows[0].coalesce)
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /api/analytics/reports:
 *   get:
 *     summary: Generate reports (placeholder endpoint)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Report generation status
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ReportResponse'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       500:
 *         description: Internal server error
 */
router.get('/reports', authenticateToken, async (req, res) => {
  // Implement report generation logic here
  res.json({ message: 'Reports generation not implemented yet' });
});

export default router;
