import { FastifyInstance } from 'fastify';
import { pool } from '../db/index.js';

export default async function userRoutes(app: FastifyInstance) {
  app.post('/api/user', async (req, reply) => {
    const { telegram_id, username, language, inn } = req.body as {
      telegram_id: number;
      username?: string;
      language?: string;
      inn?: string;
    };

    const res = await pool.query(
      `INSERT INTO users (telegram_id, username, language, inn)
       VALUES ($1, $2, COALESCE($3, 'RU'), $4)
       ON CONFLICT (telegram_id)
       DO UPDATE SET
         username = COALESCE(EXCLUDED.username, users.username),
         language = COALESCE(EXCLUDED.language, users.language),
         inn = COALESCE(EXCLUDED.inn, users.inn),
         updated_at = NOW()
       RETURNING *`,
      [telegram_id, username ?? null, language ?? null, inn ?? null]
    );

    return reply.send({ user: res.rows[0] });
  });

  app.get('/api/user/:telegramId', async (req, reply) => {
    const { telegramId } = req.params as { telegramId: string };
    const res = await pool.query('SELECT * FROM users WHERE telegram_id = $1', [telegramId]);
    return reply.send({ user: res.rows[0] ?? null });
  });
}
