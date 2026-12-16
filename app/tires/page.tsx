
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
  const [brand, setBrand] = useState("Усі");
  const [size, setSize] = useState("");
  const [season, setSeason] = useState("Усі");
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    async function loadTires() {
      const { data, error } = await supabase
        .from("used_tires")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (error) {
        setError("Не вдалося завантажити оголошення. Спробуйте оновити сторінку.");
      } else {
        setTires((data || []) as Tire[]);
      }

      setLoading(false);
    }

    loadTires();
  }, []);

  const brands = useMemo(
    () => [
      "Усі",
      ...Array.from(new Set(tires.map((t) => t.brand).filter(Boolean))).sort(),
    ],
    [tires]
  );

  const filteredTires = useMemo(() => {
    const result = tires.filter((tire) => {
      const brandMatch = brand === "Усі" || tire.brand === brand;
      const sizeMatch = tire.size
        .toLowerCase()
        .includes(size.trim().toLowerCase());

      const seasonMatch =
        season === "Усі" ||
        tire.season.toLowerCase() === season.toLowerCase() ||
        (season === "Літні" && tire.season.toLowerCase() === "летние") ||
        (season === "Зимові" && tire.season.toLowerCase() === "зимние") ||
        (season === "Всесезонні" &&
          tire.season.toLowerCase() === "всесезонные");

      return brandMatch && sizeMatch && seasonMatch;
    });

    if (sort === "cheap") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "expensive") {
      result.sort((a, b) => b.price - a.price);
    }

    return result;
  }, [tires, brand, size, season, sort]);

  const seasonLabel = (value: string) => {
    const v = value.toLowerCase();
    if (v === "летние" || v === "літні") return "Літні";
    if (v === "зимние" || v === "зимові") return "Зимові";
    if (v === "всесезонные" || v === "всесезонні") return "Всесезонні";
    return value;
  };

  const phone = (value: string | null) =>
    (value || "0664263392").replace(/[^\d+]/g, "");

  return (
    <main className="min-h-screen bg-[#101010] text-white px-4 py-6 sm:px-6 sm:py-10">
      <div className="max-w-6xl mx-auto">
        <a
          href="/"
          className="inline-block text-orange-400 hover:text-orange-300 mb-6"
        >
          ← На головну
        </a>

        <header className="py-6 sm:py-10">
          <p className="text-orange-500 font-bold tracking-widest text-sm">
            ШИНОМОНТАЖ НА ПОДОЛІ · ПОЛТАВА
          </p>

          <h1 className="text-3xl sm:text-5xl font-black mt-3">
            Продаж шин
          </h1>

          <p className="text-gray-400 mt-3 text-base sm:text-lg">
            Перевірені вживані шини за доступними цінами.
          </p>
        </header>

        {/* Фільтри */}
        <section className="bg-[#222] rounded-2xl p-4 sm:p-5 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block mb-2 text-sm text-gray-300">
              Марка шин
            </label>
            <select
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="w-full bg-[#333] border border-white/10 rounded-xl p-3 text-white"
            >
              {brands.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block mb-2 text-sm text-gray-300">
              Розмір шин
            </label>
            <input
              value={size}
              onChange={(e) => setSize(e.target.value)}
              placeholder="Наприклад, 205/55 R16"
              className="w-full bg-[#333] border border-white/10 rounded-xl p-3 text-white"
            />
          </div>

          <div>
            <label className="block mb-2 text-sm text-gray-300">
              Сезон
            </label>
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value)}
              className="w-full bg-[#333] border border-white/10 rounded-xl p-3 text-white"
            >
              <option value="Усі">Усі сезони</option>
              <option value="Літні">Літні</option>
              <option value="Зимові">Зимові</option>
              <option value="Всесезонні">Всесезонні</option>
            </select>
          </div>

          <div>
            <label className="block mb-2 text-sm text-gray-300">
              Сортування
            </label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full bg-[#333] border border-white/10 rounded-xl p-3 text-white"
            >
              <option value="newest">Спочатку нові</option>
              <option value="cheap">Спочатку дешевші</option>
              <option value="expensive">Спочатку дорожчі</option>
            </select>
          </div>
        </section>

        {loading && (
          <p className="text-gray-400 py-8 text-center">
            Завантаження оголошень...
          </p>
        )}

        {error && (
          <div className="bg-red-950/50 border border-red-500/30 rounded-xl p-5 text-red-300">
            {error}
          </div>
        )}

        {!loading && !error && filteredTires.length === 0 && (
          <div className="bg-[#222] rounded-2xl p-8 sm:p-10 text-center">
            <h2 className="text-xl sm:text-2xl font-bold">
              Оголошень не знайдено
            </h2>
            <p className="text-gray-400 mt-3">
              Змініть параметри пошуку або завітайте пізніше.
            </p>
            <button
              onClick={() => {
                setBrand("Усі");
                setSize("");
                setSeason("Усі");
                setSort("newest");
              }}
              className="mt-5 bg-orange-600 rounded-xl px-5 py-3 font-semibold"
            >
              Скинути фільтри
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filteredTires.map((tire) => (
            <article
              key={tire.id}
              className="bg-[#222] rounded-2xl overflow-hidden border border-white/10 flex flex-col"
            >
              {/* Компактна фотогалерея */}
              {tire.image_urls?.length ? (
                <div
                  className="flex w-full overflow-x-auto snap-x snap-mandatory bg-[#181818]"
                  style={{ height: "220px" }}
                >
                  {tire.image_urls.map((url, index) => (
                    <div
                      key={`${tire.id}-${index}`}
                      className="shrink-0 w-full snap-center flex items-center justify-center"
                      style={{ height: "220px" }}
                    >
                      <img
                        src={url}
                        alt={`${tire.brand} ${tire.model} — фото ${index + 1}`}
                        className="block w-full object-contain"
                        style={{
                          height: "220px",
                          maxHeight: "220px",
                          objectFit: "contain",
                        }}
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-48 bg-[#303030] flex items-center justify-center text-gray-500">
                  Фотографії відсутні
                </div>
              )}

              <div className="p-5 flex flex-col flex-1">
                <h2 className="text-xl sm:text-2xl font-bold">
                  {tire.brand} {tire.model}
                </h2>

                <p className="text-orange-400 text-lg font-semibold mt-2">
                  {tire.size}
                </p>

                <p className="text-gray-300 mt-3">
                  {seasonLabel(tire.season)} · {tire.condition}
                </p>

                {tire.tread_depth !== null && (
                  <p className="text-gray-400 mt-2">
                    Глибина протектора: {tire.tread_depth} мм
                  </p>
                )}

                {tire.year && (
                  <p className="text-gray-400 mt-1">
                    Рік виробництва: {tire.year}
                  </p>
                )}

                {tire.quantity !== null && (
                  <p className="text-gray-400 mt-1">
                    У наявності: {tire.quantity} шт.
                  </p>
                )}

                {tire.description && (
                  <p className="text-gray-300 mt-4 whitespace-pre-line">
                    {tire.description}
                  </p>
                )}

                <div className="mt-auto">
                  <p className="text-2xl sm:text-3xl font-black mt-6">
                    {Number(tire.price).toLocaleString("uk-UA")} грн
                  </p>

                  <a
                    href={`tel:${phone(tire.contact_phone)}`}
                    className="block text-center bg-orange-600 hover:bg-orange-700 active:bg-orange-800 rounded-xl py-4 mt-5 font-bold transition"
                  >
                    Зателефонувати продавцю
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        <footer className="text-center text-gray-500 py-12 text-sm">
          <p>Шиномонтаж на Подолі · Полтава</p>
          <p className="mt-2">Щодня з 08:00 до 18:00</p>
          <p className="mt-2">Телефон: 066 426 33 92</p>
        </footer>
      </div>
    </main>
  );
}
