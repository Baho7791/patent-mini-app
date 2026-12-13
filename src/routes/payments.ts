import { FastifyInstance } from 'fastify';
import { pool } from '../db/index.js';

export default async function paymentRoutes(app: FastifyInstance) {
  app.get('/api/payments/:telegramId', async (req, reply) => {
    const { telegramId } = req.params as { telegramId: string };
    const res = await pool.query(
      `SELECT p.*
       FROM payments p
       JOIN users u ON u.id = p.user_id
       WHERE u.telegram_id = $1
       ORDER BY p.created_at DESC`,
      [telegramId]
    );
    return reply.send({ payments: res.rows });
  });

  app.post('/api/payments', async (req, reply) => {
    const {
      telegram_id,
      inn,
      region_code,
      region_name,
      months,
      tax_amount_rub,
      gost_qr_payload,
      status,
    } = req.body as {
      telegram_id: number;
      inn: string;
      region_code: string;
      region_name: string;
      months: number;
      tax_amount_rub: number;
      gost_qr_payload: string;
      status?: string;
    };

    const userRes = await pool.query(
      'SELECT id FROM users WHERE telegram_id = $1',
      [telegram_id]
    );
    const user = userRes.rows[0];
    if (!user) {
      return reply.code(404).send({ error: 'User not found' });
    }

    const serviceFeeRub = 50;
    const totalAmountRub = tax_amount_rub + serviceFeeRub;

    const res = await pool.query(
      `INSERT INTO payments (
         user_id,
         inn,
         region_code,
         region_name,
         months,
         tax_amount_rub,
         service_fee_rub,
         total_amount_rub,
         status,
         gost_qr_payload
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, COALESCE($9, 'pending'), $10)
       RETURNING *`,
      [
        user.id,
        inn,
        region_code,
        region_name,
        months,
        tax_amount_rub,
        serviceFeeRub,
        totalAmountRub,
        status ?? null,
        gost_qr_payload,
      ]
    );

    return reply.send({ payment: res.rows[0] });
  });
}
