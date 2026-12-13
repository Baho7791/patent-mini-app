
import { FastifyInstance } from 'fastify';

const BOT_TOKEN = process.env.BOT_TOKEN || process.env.TELEGRAM_BOT_TOKEN || '';
const WEBAPP_URL = 'https://patent-mini-app.onrender.com';

export default async function telegramRoutes(app: FastifyInstance) {
  app.post('/api/telegram/webhook', async (req, reply) => {
    const update = req.body as {
      message?: {
        chat: { id: number };
        text?: string;
      };
    };

    const chatId = update?.message?.chat?.id;
    const text = update?.message?.text || '';

    if (chatId && text.startsWith('/start')) {
      if (!BOT_TOKEN) {
        req.log.error('Токен бота пустой: проверь BOT_TOKEN в Render');
        return reply.send({ ok: true });
      }

      const tgRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text:
            'Здравствуйте! 👋\n\n' +
            'Здесь вы можете рассчитать и оплатить авансовый платёж по патенту (НДФЛ) по актуальным ставкам 2026 года, получить платёжный QR-код ГОСТ и сохранить чеки.\n\n' +
            'Нажмите кнопку ниже, чтобы открыть приложение:',
          reply_markup: {
            inline_keyboard: [
              [
                {
                  text: '💳 Оплатить патент',
                  web_app: { url: WEBAPP_URL }
                }
              ]
            ]
          }
        })
      });

      const tgData = await tgRes.text();
      if (!tgRes.ok) {
        req.log.error({ status: tgRes.status, tgData }, 'Ошибка при отправке сообщения в Telegram');
      }
    }

    return reply.send({ ok: true });
  });
}
