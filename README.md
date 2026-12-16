# Шиномонтаж на Подолі — Полтава

## Локальний запуск
1. Встановіть Node.js 20 або новіший.
2. Виконайте `npm install`.
3. Створіть `.env.local` на основі `.env.example`.
4. Додайте `TELEGRAM_BOT_TOKEN` та `TELEGRAM_CHAT_ID`.
5. Виконайте `npm run dev`.

## Налаштування Telegram у Vercel
У Vercel відкрийте Project → Settings → Environment Variables і додайте:
- `TELEGRAM_BOT_TOKEN` — токен від BotFather (секретний, не публікувати).
- `TELEGRAM_CHAT_ID` — `8656089346`.

Позначте Production (за потреби Preview) та збережіть. Потім відкрийте Deployments і натисніть Redeploy на останньому деплої.

Перед публікацією перевірте адресу, телефони, графік та перелік послуг.
