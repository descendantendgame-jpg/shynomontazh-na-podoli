
"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";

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
  const [brand, setBrand] = useState("Все");
  const [size, setSize] = useState("");
  const [season, setSeason] = useState("Все");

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

  const brands = useMemo(
    () => ["Все", ...Array.from(new Set(tires.map(t => t.brand))).sort()],
    [tires]
  );

  const filteredTires = tires.filter(tire => {
    const brandMatch = brand === "Все" || tire.brand === brand;
    const sizeMatch = tire.size.toLowerCase().includes(size.toLowerCase());
    const seasonMatch = season === "Все" || tire.season === season;
    return brandMatch && sizeMatch && seasonMatch;
  });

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
            Проверенные б/у шины по доступным ценам.
          </p>
        </header>

        <section className="bg-[#222] rounded-2xl p-5 mb-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block mb-2 text-gray-300">Марка</label>
            <select
              value={brand}
              onChange={e => setBrand(e.target.value)}
              className="w-full bg-[#333] rounded-xl p-3"
            >
              {brands.map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block mb-2 text-gray-300">Размер</label>
            <input
              value={size}
              onChange={e => setSize(e.target.value)}
              placeholder="Например, 205/55 R16"
              className="w-full bg-[#333] rounded-xl p-3"
            />
          </div>

          <div>
            <label className="block mb-2 text-gray-300">Сезон</label>
            <select
              value={season}
              onChange={e => setSeason(e.target.value)}
              className="w-full bg-[#333] rounded-xl p-3"
            >
              <option>Все</option>
              <option>Летние</option>
              <option>Зимние</option>
              <option>Всесезонные</option>
            </select>
          </div>
        </section>

        {loading && (
          <p className="text-gray-400">Загрузка объявлений...</p>
        )}

        {error && <p className="text-red-400">{error}</p>}

        {!loading && !error && filteredTires.length === 0 && (
          <div className="bg-[#222] rounded-2xl p-10 text-center">
            <h2 className="text-2xl font-bold">Ничего не найдено</h2>
            <p className="text-gray-400 mt-3">
              Попробуй изменить параметры поиска.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTires.map(tire => (
            <article
              key={tire.id}
              className="bg-[#222] rounded-2xl overflow-hidden border border-white/10"
            >
              {tire.image_urls?.length ? (
                <div className="flex overflow-x-auto snap-x">
                  {tire.image_urls.map((url, index) => (
                    <img
                      key={index}
                      src={url}
                      alt={`${tire.brand} ${tire.model}`}
                      className="w-full h-52 object-contain shrink-0 snap-center bg-[#181818]"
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

                {tire.quantity !== null && (
                  <p className="text-gray-400 mt-1">
                    В наличии: {tire.quantity} шт.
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
                  href={`tel:${(tire.contact_phone || "0664263392").replace(/[^\d+]/g, "")}`}
                  className="block text-center bg-orange-600 hover:bg-orange-700 rounded-xl py-4 mt-5 font-bold"
                >
                  Позвонить продавцу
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
