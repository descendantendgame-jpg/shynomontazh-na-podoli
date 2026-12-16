
import { NextRequest, NextResponse } from "next/server";
import { supabase } from "../../../lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();

    if (!data.name || !data.phone || !data.date || !data.time) {
      return NextResponse.json(
        { error: "Заповніть обов'язкові поля." },
        { status: 400 }
      );
    }

    // Резервируем место в Supabase.
    const { data: bookingCreated, error: bookingError } =
      await supabase.rpc("create_booking", {
        p_name: String(data.name),
        p_phone: String(data.phone),
        p_car: String(data.car || ""),
        p_service: String(data.service || ""),
        p_wheel: String(data.wheel || ""),
        p_date: String(data.date),
        p_time: String(data.time),
        p_comment: String(data.comment || ""),
      });

    if (bookingError) {
      console.error("Booking error:", bookingError);

      return NextResponse.json(
        { error: "Не вдалося зберегти запис. Спробуйте ще раз." },
        { status: 500 }
      );
    }

    // Если два места уже заняты.
    if (bookingCreated !== true) {
      return NextResponse.json(
        {
          error: "На цей час уже записано два автомобілі. Будь ласка, оберіть інший час.",
          full: true,
        },
        { status: 409 }
      );
    }

    const token = process.env.TELEGRAM_BOT_TOKEN;

    const chatIds = [
      process.env.TELEGRAM_CHAT_ID,
      process.env.TELEGRAM_CHAT_ID_2,
    ].filter(Boolean);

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
      `💬 Коментар: ${safe(data.comment)}`,
    ].join("\n");

    let telegramSent = false;

    if (token && chatIds.length > 0) {
      try {
        const results = await Promise.all(
          chatIds.map(async (chatId) => {
            const response = await fetch(
              `https://api.telegram.org/bot${token}/sendMessage`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  chat_id: chatId,
                  text: message,
                  parse_mode: "HTML",
                }),
                cache: "no-store",
              }
            );

            return response.json();
          })
        );

        telegramSent = results.every((result) => result.ok);
      } catch (error) {
        console.error("Telegram error:", error);
      }
    }

    // Запись уже сохранена, даже если Telegram временно недоступен.
    return NextResponse.json({
      ok: true,
      telegramSent,
    });
  } catch (error) {
    console.error("Server error:", error);

    return NextResponse.json(
      { error: "Помилка сервера." },
      { status: 500 }
    );
  }
}
