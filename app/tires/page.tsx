
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Tire = {
  id: number;
  brand: string;
  model: string;
  size: string;
  season: string;
  condition: string;
  price: number;
  description: string | null;
  image_urls: string[] | null;
  tread_depth: number | null;
  quantity: number | null;
  year: number | null;
  contact_phone: string | null;
};

export default function TiresPage() {
  const [tires, setTires] = useState<Tire[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadTires() {
      const { data, error } = await supabase
        .from("used_tires")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (error) {
        setError("Не удалось загрузить объявления.");
      } else {
        setTires((data || []) as Tire[]);
      }

      setLoading(false);
    }

    loadTires();
  }, []);

  return (
    <main className="min-h-screen bg-[#101010] text-white px-5 py-10">
      <div className="max-w-6xl mx-auto">
        <a href="/" className="text-orange-500 hover:underline">
          ← На главную
        </a>

        <header className="py-12">
          <p className="text-orange-500 font-bold tracking-widest">
            ШИНОМОНТАЖ НА ПОДОЛІ · ПОЛТАВА
          </p>

          <h1 className="text-5xl font-black mt-4">
            Продажа шин
          </h1>

          <p className="text-gray-400 mt-4 text-lg">
            Подбор проверенных б/у шин по доступным ценам.
          </p>
        </header>

        {loading && (
          <p className="text-gray-400">Загрузка объявлений...</p>
        )}

        {error && (
          <p className="text-red-400">{error}</p>
        )}

        {!loading && !error && tires.length === 0 && (
          <div className="bg-[#222] rounded-2xl p-10 text-center">
            <h2 className="text-2xl font-bold">
              Пока нет объявлений
            </h2>
            <p className="text-gray-400 mt-3">
              Скоро здесь появятся предложения шин.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {tires.map((tire) => (
            <article
              key={tire.id}
              className="bg-[#222] rounded-2xl overflow-hidden border border-white/10"
            >
              {tire.image_urls?.length ? (
                <div className="flex overflow-x-auto">
                  {tire.image_urls.map((url, index) => (
                    <img
                      key={index}
                      src={url}
                      alt={`${tire.brand} ${tire.model}`}
                      className="w-full h-64 object-cover shrink-0"
                    />
                  ))}
                </div>
              ) : (
                <div className="h-48 bg-[#303030] flex items-center justify-center text-gray-500">
                  Нет фотографии
                </div>
              )}

              <div className="p-5">
                <h2 className="text-2xl font-bold">
                  {tire.brand} {tire.model}
                </h2>

                <p className="text-orange-400 text-lg mt-2">
                  {tire.size}
                </p>

                <p className="text-gray-300 mt-3">
                  {tire.season} · {tire.condition}
                </p>

                {tire.tread_depth !== null && (
                  <p className="text-gray-400 mt-2">
                    Протектор: {tire.tread_depth} мм
                  </p>
                )}

                {tire.year && (
                  <p className="text-gray-400 mt-1">
                    Год выпуска: {tire.year}
                  </p>
                )}

                {tire.quantity && (
                  <p className="text-gray-400 mt-1">
                    Количество: {tire.quantity} шт.
                  </p>
                )}

                {tire.description && (
                  <p className="text-gray-400 mt-4">
                    {tire.description}
                  </p>
                )}

                <p className="text-3xl font-black mt-6">
                  {tire.price.toLocaleString("uk-UA")} грн
                </p>

                <a
                  href={`tel:${tire.contact_phone || "0664263392"}`}
                  className="block text-center bg-orange-600 hover:bg-orange-700 rounded-xl py-4 mt-5 font-bold"
                >
                  Позвонить продавцу
                </a>

                <a
                  href="https://t.me/share/url?url=https://shynomontazh-na-podoli.vercel.app/tires"
                  target="_blank"
                  rel="noreferrer"
                  className="block text-center bg-[#229ED9] rounded-xl py-3 mt-3 font-bold"
                >
                  Написать в Telegram
                </a>
              </div>
            </article>
          ))}
        </div>

        <footer className="text-center text-gray-500 py-12">
          Шиномонтаж на Подолі · Полтава
          <br />
          Ежедневно 08:00–18:00
        </footer>
      </div>
    </main>
  );
}

