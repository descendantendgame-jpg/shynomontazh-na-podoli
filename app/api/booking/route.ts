
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();

    if (!data.name || !data.phone || !data.date || !data.time) {
      return NextResponse.json(
        { error: "Заповніть обов'язкові поля." },
        { status: 400 }
      );
    }

    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!token || !chatId) {
      return NextResponse.json(
        { error: "Сервіс запису ще налаштовується." },
        { status: 503 }
      );
    }

    const safe = (v: unknown) =>
      String(v || "Не вказано")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .slice(0, 500);

    const message = [
      "🛞 <b>НОВА ЗАЯВКА — ШИНОМОНТАЖ НА ПОДОЛІ</b>",
      "",
      `👤 Ім'я: ${safe(data.name)}`,
      `📞 Телефон: ${safe(data.phone)}`,
      `🚗 Авто: ${safe(data.car)}`,
      `🔧 Послуга: ${safe(data.service)}`,
      `⭕ Розмір: ${safe(data.wheel)}`,
      `📅 Дата: ${safe(data.date)}`,
      `🕒 Час: ${safe(data.time)}`,
      `💬 Коментар: ${safe(data.comment)}`
    ].join("\n");

    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: "HTML"
        }),
        cache: "no-store"
      }
    );

    const result = await response.json();

    if (!response.ok || !result.ok) {
      return NextResponse.json(
        { error: "Не вдалося надіслати заявку." },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });

  } catch {
    return NextResponse.json(
      { error: "Помилка сервера." },
      { status: 500 }
    );
  }
}
