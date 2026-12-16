
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";

const ADMIN_ID = "b359f29c-131f-45f3-84c6-fa0c5865dbb8";

type Booking = {
  id: number;
  name: string;
  phone: string;
  car: string | null;
  service: string | null;
  wheel: string | null;
  date: string;
  time: string;
  comment: string | null;
  status: string;
};

export default function Dashboard() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tires, setTires] = useState<any[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [files, setFiles] = useState<FileList | null>(null);
  const [message, setMessage] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  const [form, setForm] = useState({
    brand: "",
    model: "",
    size: "",
    season: "Летние",
    condition: "Б/у",
    price: "",
    description: "",
    tread_depth: "",
    quantity: "1",
    year: "",
    contact_phone: "0664263392"
  });

  useEffect(() => {
    async function checkAdmin() {
      const { data } = await supabase.auth.getUser();

      if (!data.user || data.user.id !== ADMIN_ID) {
        router.replace("/admin");
        return;
      }

      await Promise.all([loadTires(), loadBookings()]);
      setLoading(false);
    }

    checkAdmin();
  }, [router]);

  async function loadTires() {
    const { data, error } = await supabase
      .from("used_tires")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
      return;
    }

    setTires(data || []);
  }

  async function loadBookings() {
    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .order("date", { ascending: true })
      .order("time", { ascending: true });

    if (error) {
      setBookingMessage("Ошибка загрузки записей: " + error.message);
      return;
    }

    setBookings((data || []) as Booking[]);
  }

  async function cancelBooking(booking: Booking) {
    const confirmed = confirm(
      `Отменить запись ${booking.name} на ${booking.date} в ${booking.time}?`
    );

    if (!confirmed) return;

    setCancellingId(booking.id);
    setBookingMessage("");

    const { error } = await supabase
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("id", booking.id)
      .eq("status", "confirmed");

    if (error) {
      setBookingMessage("Не удалось отменить запись: " + error.message);
    } else {
      setBookingMessage("Запись отменена. Место освобождено.");
      await loadBookings();
    }

    setCancellingId(null);
  }

  async function addTire(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const imageUrls: string[] = [];

      if (files) {
        for (const file of Array.from(files)) {
          const path = `${Date.now()}-${Math.random().toString(36).slice(2)}-${file.name}`;

          const { error: uploadError } = await supabase.storage
            .from("wheel-photos")
            .upload(path, file);

          if (uploadError) throw uploadError;

          const { data } = supabase.storage
            .from("wheel-photos")
            .getPublicUrl(path);

          imageUrls.push(data.publicUrl);
        }
      }

      const { error } = await supabase
        .from("used_tires")
        .insert({
          ...form,
          price: Number(form.price),
          tread_depth: form.tread_depth ? Number(form.tread_depth) : null,
          quantity: Number(form.quantity),
          year: form.year ? Number(form.year) : null,
          image_urls: imageUrls,
          is_active: true
        });

      if (error) throw error;

      setMessage("Объявление успешно добавлено!");

      setForm({
        brand: "",
        model: "",
        size: "",
        season: "Летние",
        condition: "Б/у",
        price: "",
        description: "",
        tread_depth: "",
        quantity: "1",
        year: "",
        contact_phone: "0664263392"
      });

      setFiles(null);
      await loadTires();
    } catch (error: any) {
      setMessage("Ошибка: " + error.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(tire: any) {
    const { error } = await supabase
      .from("used_tires")
      .update({ is_active: !tire.is_active })
      .eq("id", tire.id);

    if (error) {
      setMessage(error.message);
    } else {
      await loadTires();
    }
  }

  async function deleteTire(id: number) {
    if (!confirm("Удалить это объявление?")) return;

    const { error } = await supabase
      .from("used_tires")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Объявление удалено.");
      await loadTires();
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/admin");
  }

  const activeBookings = bookings.filter(
    booking => booking.status === "confirmed"
  );

  const cancelledBookings = bookings.filter(
    booking => booking.status === "cancelled"
  );

  if (loading) {
    return <main style={page}>Загрузка панели...</main>;
  }

  return (
    <main style={page}>
      <div style={container}>
        <button onClick={logout} style={secondary}>
          Выйти
        </button>

        <h1>Панель администратора</h1>
        <p style={{ color: "#aaa" }}>
          Шиномонтаж на Подолі
        </p>

        <h2>Записи на шиномонтаж</h2>

        <div style={card}>
          <div style={bookingHeader}>
            <h3 style={{ margin: 0 }}>Активные записи</h3>
            <button onClick={loadBookings} style={secondary}>
              Обновить
            </button>
          </div>

          <p style={{ color: "#aaa" }}>
            Всего активных записей: {activeBookings.length}
          </p>

          {bookingMessage && (
            <p style={{ color: "#f0b45c" }}>{bookingMessage}</p>
          )}

          {activeBookings.length === 0 && (
            <p style={{ color: "#aaa" }}>Активных записей пока нет.</p>
          )}

          {activeBookings.map(booking => (
            <div key={booking.id} style={bookingCard}>
              <h3>{booking.name}</h3>
              <p>📞 {booking.phone}</p>
              <p>🚗 {booking.car || "Автомобиль не указан"}</p>
              <p>🔧 {booking.service || "Услуга не указана"}</p>
              <p>⭕ {booking.wheel || "Размер не указан"}</p>
              <p>📅 {booking.date} · 🕒 {booking.time}</p>

              {booking.comment && (
                <p>💬 {booking.comment}</p>
              )}

              <button
                onClick={() => cancelBooking(booking)}
                disabled={cancellingId === booking.id}
                style={danger}
              >
                {cancellingId === booking.id
                  ? "Отменяю..."
                  : "Отменить запись"}
              </button>
            </div>
          ))}
        </div>

        <h2>История отменённых записей ({cancelledBookings.length})</h2>

        <div style={card}>
          {cancelledBookings.length === 0 && (
            <p style={{ color: "#aaa" }}>
              Отменённых записей пока нет.
            </p>
          )}

          {cancelledBookings.map(booking => (
            <div key={booking.id} style={bookingCard}>
              <h3>{booking.name}</h3>
              <p>📞 {booking.phone}</p>
              <p>🚗 {booking.car || "Автомобиль не указан"}</p>
              <p>📅 {booking.date} · 🕒 {booking.time}</p>
              <p style={{ color: "#ff7777" }}>
                Статус: отменена
              </p>
            </div>
          ))}
        </div>

        <h2>Добавить шины</h2>

        <form onSubmit={addTire} style={card}>
          <label>Марка</label>
          <input required style={field} value={form.brand}
            onChange={e => setForm({...form, brand: e.target.value})} />

          <label>Модель</label>
          <input style={field} value={form.model}
            onChange={e => setForm({...form, model: e.target.value})} />

          <label>Размер, например 205/55 R16</label>
          <input required style={field} value={form.size}
            onChange={e => setForm({...form, size: e.target.value})} />

          <label>Сезон</label>
          <select style={field} value={form.season}
            onChange={e => setForm({...form, season: e.target.value})}>
            <option>Летние</option>
            <option>Зимние</option>
            <option>Всесезонные</option>
          </select>

          <label>Состояние</label>
          <select style={field} value={form.condition}
            onChange={e => setForm({...form, condition: e.target.value})}>
            <option>Б/у</option>
            <option>Новые</option>
          </select>

          <label>Цена за комплект или штуку, грн</label>
          <input required type="number" min="1" style={field}
            value={form.price}
            onChange={e => setForm({...form, price: e.target.value})} />

          <label>Глубина протектора, мм</label>
          <input type="number" step="0.1" style={field}
            value={form.tread_depth}
            onChange={e => setForm({...form, tread_depth: e.target.value})} />

          <label>Количество</label>
          <input type="number" min="1" style={field}
            value={form.quantity}
            onChange={e => setForm({...form, quantity: e.target.value})} />

          <label>Год производства</label>
          <input type="number" style={field} value={form.year}
            onChange={e => setForm({...form, year: e.target.value})} />

          <label>Телефон для связи</label>
          <input style={field} value={form.contact_phone}
            onChange={e => setForm({...form, contact_phone: e.target.value})} />

          <label>Описание</label>
          <textarea style={field} rows={4} value={form.description}
            onChange={e => setForm({...form, description: e.target.value})} />

          <label>Фотографии шин</label>
          <input
            type="file"
            accept="image/*"
            multiple
            style={field}
            onChange={e => setFiles(e.target.files)}
          />

          <button type="submit" disabled={saving} style={primary}>
            {saving ? "Сохраняю..." : "Добавить объявление"}
          </button>

          {message && <p>{message}</p>}
        </form>

        <h2>Мои объявления ({tires.length})</h2>

        {tires.map(tire => (
          <div key={tire.id} style={card}>
            <h3>{tire.brand} {tire.model}</h3>
            <p>{tire.size} · {tire.season}</p>
            <p>{Number(tire.price).toLocaleString("uk-UA")} грн</p>
            <p>{tire.is_active ? "Активно" : "Скрыто"}</p>

            {tire.image_urls?.map((url: string, i: number) => (
              <img key={i} src={url} alt="Шины"
                style={{ width: 100, height: 100, objectFit: "cover", margin: 5 }} />
            ))}

            <button onClick={() => toggleActive(tire)} style={secondary}>
              {tire.is_active ? "Скрыть" : "Опубликовать"}
            </button>

            <button onClick={() => deleteTire(tire.id)} style={danger}>
              Удалить
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}

const page: React.CSSProperties = {
  minHeight: "100vh",
  background: "#111",
  color: "white",
  padding: 20
};

const container: React.CSSProperties = {
  maxWidth: 650,
  margin: "0 auto"
};

const card: React.CSSProperties = {
  background: "#222",
  padding: 20,
  borderRadius: 12,
  marginBottom: 20
};

const bookingCard: React.CSSProperties = {
  background: "#303030",
  padding: 15,
  borderRadius: 10,
  marginTop: 14,
  marginBottom: 14,
  border: "1px solid #484848"
};

const bookingHeader: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  flexWrap: "wrap",
  gap: 8
};

const field: React.CSSProperties = {
  display: "block",
  width: "100%",
  padding: 12,
  marginTop: 7,
  marginBottom: 16,
  background: "#333",
  color: "white",
  border: "1px solid #555",
  borderRadius: 7,
  boxSizing: "border-box"
};

const primary: React.CSSProperties = {
  width: "100%",
  padding: 15,
  background: "#159b65",
  color: "white",
  border: 0,
  borderRadius: 8,
  fontSize: 16
};

const secondary: React.CSSProperties = {
  padding: 12,
  margin: "5px",
  background: "#444",
  color: "white",
  border: 0,
  borderRadius: 7
};

const danger: React.CSSProperties = {
  ...secondary,
  background: "#a83232"
};
