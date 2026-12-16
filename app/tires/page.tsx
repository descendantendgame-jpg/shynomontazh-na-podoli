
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
  is_active?: boolean;
  created_at?: string;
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
        setError(
          "Не вдалося завантажити оголошення. Спробуйте оновити сторінку."
        );
      } else {
        setTires((data || []) as Tire[]);
      }

      setLoading(false);
    }

    loadTires();
  }, []);

  const brands = useMemo(() => {
    return [
      "Усі",
      ...Array.from(
        new Set(tires.map((t) => t.brand).filter(Boolean))
      ).sort(),
    ];
  }, [tires]);

  const filteredTires = useMemo(() => {
    const result = tires.filter((tire) => {
      const brandMatch =
        brand === "Усі" || tire.brand === brand;

      const sizeMatch = tire.size
        .toLowerCase()
        .includes(size.trim().toLowerCase());

      const normalizedSeason = tire.season.toLowerCase();

      const seasonMatch =
        season === "Усі" ||
        (season === "Літні" &&
          ["літні", "летние"].includes(normalizedSeason)) ||
        (season === "Зимові" &&
          ["зимові", "зимние"].includes(normalizedSeason)) ||
        (season === "Всесезонні" &&
          ["всесезонні", "всесезонные"].includes(normalizedSeason));

      return brandMatch && sizeMatch && seasonMatch;
    });

    if (sort === "cheap") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sort === "expensive") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    }

    return result;
  }, [tires, brand, size, season, sort]);

  function resetFilters() {
    setBrand("Усі");
    setSize("");
    setSeason("Усі");
    setSort("newest");
  }

  function seasonLabel(value: string) {
    const v = value.toLowerCase();

    if (v === "летние" || v === "літні") return "Літні";
    if (v === "зимние" || v === "зимові") return "Зимові";
    if (v === "всесезонные" || v === "всесезонні") {
      return "Всесезонні";
    }

    return value;
  }

  function phone(value: string | null) {
    return (value || "0664263392").replace(/[^\d+]/g, "");
  }

  return (
    <main className="min-h-screen bg-[#101010] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">

        {/* Верхня панель */}
        <div className="flex items-center justify-between gap-4">
          <a
            href="/"
            className="text-gray-300 hover:text-orange-400 transition"
          >
            ← На головну
          </a>

          <span className="text-orange-500 font-bold tracking-widest text-sm">
            ПОЛТАВА
          </span>
        </div>

        {/* Заголовок */}
        <header className="py-10 sm:py-14">
          <p className="text-orange-500 font-bold tracking-[0.2em] text-xs sm:text-sm">
            ШИНОМОНТАЖ НА ПОДОЛІ
          </p>

          <h1 className="text-4xl sm:text-6xl font-black mt-4 tracking-tight">
            КАТАЛОГ <span className="text-orange-500">ШИН</span>
          </h1>

          <p className="text-gray-400 mt-4 text-base sm:text-lg max-w-2xl">
            Підбирайте якісні вживані шини за вигідними цінами.
            Переглядайте пропозиції та телефонуйте нам.
          </p>

          <div className="flex flex-wrap gap-3 mt-7">
            <span className="bg-[#242424] border border-white/10 rounded-full px-4 py-2 text-sm text-gray-300">
              Перевірені шини
            </span>

            <span className="bg-[#242424] border border-white/10 rounded-full px-4 py-2 text-sm text-gray-300">
              Вигідні ціни
            </span>

            <span className="bg-[#242424] border border-white/10 rounded-full px-4 py-2 text-sm text-gray-300">
              Полтава
            </span>
          </div>
        </header>

        {/* Фільтри */}
        <section className="bg-[#1c1c1c] border border-white/10 rounded-2xl p-4 sm:p-6 mb-8 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2 className="text-xl font-bold">
              Знайти шини
            </h2>

            <button
              onClick={resetFilters}
              className="text-sm text-orange-400 hover:text-orange-300 transition"
            >
              Скинути фільтри
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block mb-2 text-sm text-gray-400">
                Марка
              </label>

              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full bg-[#303030] border border-white/10 rounded-xl p-3 text-white outline-none focus:border-orange-500"
              >
                {brands.map((item) => (
                  <option key={item} value={item}>
                    {item === "Усі" ? "Усі марки" : item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block mb-2 text-sm text-gray-400">
                Розмір
              </label>

              <input
                value={size}
                onChange={(e) => setSize(e.target.value)}
                placeholder="Наприклад, 205/55 R16"
                className="w-full bg-[#303030] border border-white/10 rounded-xl p-3 text-white outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block mb-2 text-sm text-gray-400">
                Сезон
              </label>

              <select
                value={season}
                onChange={(e) => setSeason(e.target.value)}
                className="w-full bg-[#303030] border border-white/10 rounded-xl p-3 text-white outline-none focus:border-orange-500"
              >
                <option value="Усі">Усі сезони</option>
                <option value="Літні">Літні</option>
                <option value="Зимові">Зимові</option>
                <option value="Всесезонні">Всесезонні</option>
              </select>
            </div>

            <div>
              <label className="block mb-2 text-sm text-gray-400">
                Сортування
              </label>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-full bg-[#303030] border border-white/10 rounded-xl p-3 text-white outline-none focus:border-orange-500"
              >
                <option value="newest">Спочатку нові</option>
                <option value="cheap">Від дешевих</option>
                <option value="expensive">Від дорогих</option>
              </select>
            </div>
          </div>
        </section>

        {/* Кількість результатів */}
        {!loading && !error && (
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl sm:text-2xl font-bold">
              Наші пропозиції
            </h2>

            <span className="text-sm text-gray-400">
              Знайдено: {filteredTires.length}
            </span>
          </div>
        )}

        {/* Завантаження */}
        {loading && (
          <div className="text-center py-20">
            <div className="animate-spin w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full mx-auto" />
            <p className="text-gray-400 mt-5">
              Завантаження оголошень...
            </p>
          </div>
        )}

        {/* Помилка */}
        {error && (
          <div className="bg-red-950/50 border border-red-500/30 rounded-2xl p-6 text-red-300">
            {error}
          </div>
        )}

        {/* Порожній каталог */}
        {!loading && !error && filteredTires.length === 0 && (
          <div className="bg-[#1c1c1c] border border-white/10 rounded-2xl p-10 text-center">
            <div className="text-5xl mb-5">🚗</div>

            <h2 className="text-2xl font-bold">
              Шини не знайдено
            </h2>

            <p className="text-gray-400 mt-3">
              Спробуйте змінити параметри пошуку.
            </p>

            <button
              onClick={resetFilters}
              className="mt-6 bg-orange-600 hover:bg-orange-500 rounded-xl px-6 py-3 font-bold transition"
            >
              Показати всі шини
            </button>
          </div>
        )}

        {/* Картки товарів */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
          {filteredTires.map((tire) => (
            <article
              key={tire.id}
              className="group bg-[#1c1c1c] rounded-2xl overflow-hidden border border-white/10 hover:border-orange-500/50 shadow-lg transition-all duration-300 flex flex-col"
            >

              {/* ФОТОГРАФІЇ — МАЛЕНЬКИЙ РОЗМІР */}
              {tire.image_urls?.length ? (
                <div className="w-full h-[150px] overflow-x-auto snap-x snap-mandatory bg-[#151515] flex items-center">
                  {tire.image_urls.map((url, index) => (
                    <div
                      key={`${tire.id}-${index}`}
                      className="min-w-full h-[150px] shrink-0 snap-center flex items-center justify-center"
                    >
                      <img
                        src={url}
                        alt={`${tire.brand} ${tire.model}`}
                        loading="lazy"
                        style={{
                          width: "20%",
                          height: "120px",
                          objectFit: "contain",
                        }}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-[150px] bg-[#252525] flex items-center justify-center text-gray-500">
                  Фотографії відсутні
                </div>
              )}

              <div className="p-5 flex flex-col flex-1">

                {/* Назва */}
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight group-hover:text-orange-400 transition-colors">
                  {tire.brand} {tire.model}
                </h2>

                {/* Розмір */}
                <div className="mt-3">
                  <span className="inline-block bg-orange-500/10 border border-orange-500/30 text-orange-400 rounded-lg px-3 py-2 font-bold">
                    {tire.size}
                  </span>
                </div>

                {/* Характеристики */}
                <div className="grid grid-cols-2 gap-3 mt-5 text-sm">
                  <div className="bg-[#292929] rounded-xl p-3">
                    <p className="text-gray-500 text-xs">Сезон</p>
                    <p className="font-semibold mt-1">
                      {seasonLabel(tire.season)}
                    </p>
                  </div>

                  <div className="bg-[#292929] rounded-xl p-3">
                    <p className="text-gray-500 text-xs">Стан</p>
                    <p className="font-semibold mt-1">
                      {tire.condition}
                    </p>
                  </div>

                  {tire.tread_depth !== null && (
                    <div className="bg-[#292929] rounded-xl p-3">
                      <p className="text-gray-500 text-xs">Протектор</p>
                      <p className="font-semibold mt-1">
                        {tire.tread_depth} мм
                      </p>
                    </div>
                  )}

                  {tire.year && (
                    <div className="bg-[#292929] rounded-xl p-3">
                      <p className="text-gray-500 text-xs">Рік випуску</p>
                      <p className="font-semibold mt-1">
                        {tire.year}
                      </p>
                    </div>
                  )}

                  {tire.quantity !== null && (
                    <div className="bg-[#292929] rounded-xl p-3 col-span-2">
                      <p className="text-gray-500 text-xs">Наявність</p>
                      <p className="font-semibold mt-1">
                        {tire.quantity} шт.
                      </p>
                    </div>
                  )}
                </div>

                {/* Опис */}
                {tire.description && (
                  <p className="text-gray-400 text-sm leading-relaxed mt-5 whitespace-pre-line">
                    {tire.description}
                  </p>
                )}

                {/* Ціна та дзвінок */}
                <div className="mt-auto pt-6">
                  <p className="text-xs text-gray-500 mb-1">
                    Вартість
                  </p>

                  <p className="text-3xl font-black text-white tracking-tight">
                    {Number(tire.price).toLocaleString("uk-UA")} грн
                  </p>

                  <a
                    href={`tel:${phone(tire.contact_phone)}`}
                    className="block text-center bg-orange-600 hover:bg-orange-500 active:scale-[0.98] rounded-xl py-4 mt-5 font-extrabold shadow-lg shadow-orange-600/20 transition-all"
                  >
                    ☎ Зателефонувати
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Контакти */}
        <section className="mt-14 bg-[#1c1c1c] border border-white/10 rounded-2xl p-6 sm:p-9 text-center">
          <p className="text-orange-500 font-bold tracking-widest text-sm">
            ШИНОМОНТАЖ НА ПОДОЛІ
          </p>

          <h2 className="text-2xl sm:text-3xl font-black mt-3">
            Потрібна консультація?
          </h2>

          <p className="text-gray-400 mt-3">
            Зателефонуйте нам — допоможемо з вибором шин.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-3 mt-6">
            <a
              href="tel:0664263392"
              className="bg-orange-600 hover:bg-orange-500 rounded-xl px-7 py-4 font-bold transition"
            >
              066 426 33 92
            </a>

            <a
              href="tel:0503041118"
              className="bg-[#333] hover:bg-[#444] rounded-xl px-7 py-4 font-bold transition"
            >
              050 304 11 18
            </a>
          </div>
        </section>

        {/* Підвал */}
        <footer className="text-center text-gray-500 py-10 text-sm">
          <p className="font-semibold text-gray-300">
            Шиномонтаж на Подолі · Полтава
          </p>

          <p className="mt-2">
            Щодня з 08:00 до 18:00
          </p>

          <p className="mt-2">
            © {new Date().getFullYear()} Усі права захищені
          </p>
        </footer>

      </div>
    </main>
  );
}
