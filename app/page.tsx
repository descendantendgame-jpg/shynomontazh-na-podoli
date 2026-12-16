
"use client";

import { useState } from "react";

export default function Home() {
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());

    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Помилка надсилання");
      setStatus("Дякуємо! Заявку надіслано. Ми зв’яжемося з вами!");
      form.reset();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Помилка. Зателефонуйте нам.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
       <style jsx>{`
        .wheel-animation {
          width: 170px;
          height: 170px;
          margin: 25px auto;
          filter: drop-shadow(0 0 18px rgba(255, 100, 30, 0.3));
        }

        .wheel-animation svg {
          width: 100%;
          height: 100%;
          animation: wheel-spin 5s linear infinite;
        }

        @keyframes wheel-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @media (prefers-reduced-motion: reduce) {
          .wheel-animation svg {
            animation: none;
          }
        }
      `}</style>

      <header>
        <a href="#" className="logo">ШИНОМОНТАЖ <b>НА ПОДОЛІ</b></a>
        <a href="tel:+380664263392">066 426 33 92</a>
      </header>

      <section className="hero">
        <p className="orange">ШИНОМОНТАЖ У ПОЛТАВІ</p>
        <h1>ВПЕВНЕНІСТЬ<br/>НА КОЖНОМУ<br/><span>КІЛОМЕТРІ.</span></h1>
        <p>Професійний догляд за колесами вашого автомобіля.</p>
        <div className="wheel-animation">
          <svg viewBox="0 0 200 200" fill="none">
            <circle cx="100" cy="100" r="94" fill="#171717" stroke="#777" strokeWidth="5"/>
            <circle cx="100" cy="100" r="80" fill="#292929" stroke="#ff6428" strokeWidth="3"/>
            <circle cx="100" cy="100" r="68" fill="#111" stroke="#888" strokeWidth="3"/>
            {Array.from({length:10}, (_,i) => (
              <g key={i} transform={`rotate(${i*36} 100 100)`}>
                <path d="M94 34 L106 34 L114 87 L100 100 L86 87 Z" fill="#aaa" stroke="#444" strokeWidth="2"/>
                <path d="M100 39 L100 88" stroke="#eee" strokeWidth="2"/>
              </g>
            ))}
            <circle cx="100" cy="100" r="27" fill="#333" stroke="#ff6428" strokeWidth="4"/>
            <circle cx="100" cy="100" r="12" fill="#aaa" stroke="#eee" strokeWidth="3"/>
            {Array.from({length:5}, (_,i) => (
              <circle key={i} cx={100+20*Math.cos(i*2*Math.PI/5)} cy={100+20*Math.sin(i*2*Math.PI/5)} r="3" fill="#eee"/>
            ))}
          </svg>
        </div>
        <a className="button" href="#booking">ЗАПИСАТИСЯ ОНЛАЙН ↗</a>
        <p className="hours">ЩОДНЯ · 08:00–18:00 · ПОЛТАВА</p>
      </section>

      <section style={{ padding: "60px 20px", background: "#111", color: "#fff" }}>
        <p className="orange">НАШІ РОБОТИ</p>
        <h2>РЕЗУЛЬТАТ, ЯКИЙ ГОВОРИТЬ САМ ЗА СЕБЕ.</h2>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "20px",
          marginTop: "30px"
        }}>
          <img
            src="https://aupksocykdrwofjhvbgf.supabase.co/storage/v1/object/public/wheel-photos/IMG_9281.jpeg"
            alt="Робота шиномонтажу на Подолі"
            style={{ width: "100%", height: "280px", objectFit: "cover", borderRadius: "12px" }}
          />
          <img
            src="https://aupksocykdrwofjhvbgf.supabase.co/storage/v1/object/public/wheel-photos/IMG_9282.jpeg"
            alt="Робота шиномонтажу на Подолі"
            style={{ width: "100%", height: "280px", objectFit: "cover", borderRadius: "12px" }}
          />
        </div>
      </section>

      <section className="services">
        <p className="orange">НАШІ ПОСЛУГИ</p>
        <h2>СЕРВІС, ЯКОМУ МОЖНА ДОВІРЯТИ.</h2>
        
<div className="cards">
  <article><span>01</span><h3>Шиномонтаж</h3><p>Монтаж та заміна шин R13–R22.</p></article>
  <article><span>02</span><h3>Балансування</h3><p>Комфорт та плавність руху вашого авто.</p></article>
  <article><span>03</span><h3>Правка дисків</h3><p>Відновлення геометрії автомобільних дисків.</p></article>
  <article><span>04</span><h3>Аргонне зварювання дисків</h3><p>Зварювання тріщин та пошкоджень дисків.</p></article>
  <article><span>05</span><h3>Ремонт шин</h3><p>Усунення проколів та пошкоджень шин.</p></article>
</div>
      </section>

      <section className="booking" id="booking">
        <p className="orange">ОНЛАЙН-ЗАПИС</p>
        <h2>ЗАПИШІТЬСЯ НА ЗРУЧНИЙ ЧАС</h2>
        <form onSubmit={submit}>
          <label>Ваше ім’я<input name="name" placeholder="Ваше ім’я" required /></label>
          <label>Телефон<input name="phone" type="tel" placeholder="+380..." required /></label>
          <label>Автомобіль<input name="car" placeholder="Марка та модель" /></label>
          <label>Послуга
            <select name="service">
              <option>Шиномонтаж</option>
              <option>Балансування</option>
              <option>Правка дисків</option>
              <option>Аргонне зварювання дисків</option>
              <option>Ремонт шин</option>
              <option>Консультація</option>
            </select>
          </label>
          <label>Розмір коліс
            <select name="wheel">
              <option>Не вказано</option>
              {Array.from({length:10},(_,i)=><option key={i}>R{i+13}</option>)}
            </select>
          </label>
          <label>Дата<input name="date" type="date" required /></label>
          <label>Час
            <select name="time">
              {["08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00"].map(t=><option key={t}>{t}</option>)}
            </select>
          </label>
          <label>Коментар<textarea name="comment" placeholder="Додаткова інформація" /></label>
          <button className="button" disabled={loading}>{loading ? "НАДСИЛАННЯ..." : "НАДІСЛАТИ ЗАЯВКУ ↗"}</button>
          {status && <p>{status}</p>}
        </form>
      </section>

      <section className="contacts">
        <p className="orange">МИ ЧЕКАЄМО НА ВАС</p>
        <h2>ШИНОМОНТАЖ НА ПОДОЛІ</h2>
        <p>📍 вул. Великорогізнянська, 33, Полтава</p>
        <p>📞 066 426 33 92</p>
        <p>📞 050 304 11 18</p>
        <p>🕒 Щодня з 08:00 до 18:00</p>
        <a href="https://maps.app.goo.gl/6vQn6qH7F9QtjJpL8?g_st=ic" target="_blank" rel="noopener noreferrer">
  ПОКАЗАТИ НА КАРТІ ↗
</a>
      </section>

      <footer>© 2026 ШИНОМОНТАЖ НА ПОДОЛІ · ПОЛТАВА</footer>
    </main>
  );
}
