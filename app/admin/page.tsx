
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError("Неверный email или пароль.");
      setLoading(false);
      return;
    }

    if (data.user.id !== "b359f29c-131f-45f3-84c6-fa0c5865dbb8") {
      await supabase.auth.signOut();
      setError("У вас нет доступа администратора.");
      setLoading(false);
      return;
    }

    router.push("/admin/dashboard");
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#111",
      color: "white",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 20
    }}>
      <form onSubmit={handleLogin} style={{
        width: "100%",
        maxWidth: 400,
        background: "#202020",
        padding: 28,
        borderRadius: 16
      }}>
        <h1 style={{ fontSize: 28, marginBottom: 8 }}>
          Панель администратора
        </h1>
        <p style={{ color: "#aaa", marginBottom: 25 }}>
          Шиномонтаж на Подолі
        </p>

        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={inputStyle}
          placeholder="Ваш email"
        />

        <label>Пароль</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={inputStyle}
          placeholder="Ваш пароль"
        />

        {error && (
          <p style={{ color: "#ff7777", marginBottom: 15 }}>{error}</p>
        )}

        <button type="submit" disabled={loading} style={{
          width: "100%",
          padding: 15,
          background: "#16a36a",
          color: "white",
          border: 0,
          borderRadius: 8,
          fontSize: 16
        }}>
          {loading ? "Входим..." : "Войти"}
        </button>
      </form>
    </main>
  );
}

const inputStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  padding: 13,
  marginTop: 8,
  marginBottom: 20,
  background: "#333",
  color: "white",
  border: "1px solid #555",
  borderRadius: 8,
  fontSize: 16,
  boxSizing: "border-box"
};
