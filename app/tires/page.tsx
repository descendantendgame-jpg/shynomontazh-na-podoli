
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";

type Tire = {
  id: number;
  brand: string | null;
  model: string | null;
  size: string | null;
  season: string | null;
  condition: string | null;
  price: number | null;
  description: string | null;
  image_urls: string[] | null;
  tread_depth: number | null;
  quantity: number | null;
  year: number | null;
  contact_phone: string | null;
  is_active?: boolean;
  created_at?: string;
};

const DEFAULT_PHONE = "0664263392";

function normalize(value: string | null | undefined) {
  return (value || "").trim().toLowerCase();
}

function seasonLabel(value: string | null) {
  const v = normalize(value);

  if (["летние", "літні", "літня", "летняя"].includes(v)) return "Літні";
  if (["зимние", "зимові", "зимова", "зимняя"].includes(v)) return "Зимові";
  if (["всесезонные", "всесезонні", "всесезонна"].includes(v)) return "Всесезонні";

  return value || "Не вказано";
}

function phone(value: string | null) {
  return (value || DEFAULT_PHONE).replace(/[^\d+]/g, "");
}

export default function TiresPage() {
  const [tires, setTires] = useState<Tire[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [brand, setBrand] = useState("Усі");
  const [size, setSize] = useState("");
  const [season, setSeason] = useState("Усі");
  const [sort, setSort] = useState("newest");

  const loadTires = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("used_tires")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      setError("Не вдалося завантажити оголошення. Спробуйте ще раз.");
      setLoading(false);
      return;
    }

    setTires((data || []) as Tire[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadTires();
  }, [loadTires]);

  const brands = useMemo(() => {
    const unique = Array.from(
      new Set(tires.map((t) => (t.brand || "").trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b, "uk"));

    return ["Усі", ...unique];
  }, [tires]);

  const filteredTires = useMemo(() => {
    const result = tires.filter((tire) => {
      const brandMatch = brand === "Усі" || tire.brand === brand;
      const sizeMatch = normalize(tire.size).includes(normalize(size));

      const currentSeason = normalize(tire.season);

      const seasonMatch =
        season === "Усі" ||
        (season === "Літні" &&
          ["літні", "літня", "летние", "летняя"].includes(currentSeason)) ||
        (season === "Зимові" &&
          ["зимові", "зимова", "зимние", "зимняя"].includes(currentSeason)) ||
        (season === "Всесезонні" &&
          ["всесезонні", "всесезонна", "всесезонные"].includes(currentSeason));

      return brandMatch && sizeMatch && seasonMatch;
    });

    if (sort === "cheap") {
      result.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    } else if (sort === "expensive") {
      result.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    }

    return result;
  }, [tires, brand, size, season, sort]);

  function resetFilters() {
    setBrand("Усі");
    setSize("");
    setSeason("Усі");
    setSort("newest");
  }

  const money = (value: number | null) =>
    Number(value || 0).toLocaleString("uk-UA");

  return (
    <main className="tires-page">
      <style jsx global>{`
        .tires-page {
          width: 100%;
          min-height: 100vh;
          padding: 0;
          margin: 0;
          overflow-x: hidden;
          background: #101010;
          color: #fff;
          font-family: Arial, Helvetica, sans-serif;
          font-size: 16px;
          line-height: 1.5;
        }

        .tires-page * {
          box-sizing: border-box;
        }

        .tires-container {
          width: 100%;
          max-width: 1180px;
          margin: 0 auto;
          padding: 24px 22px 40px;
        }

        .tires-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          font-size: 15px;
        }

        .tires-top a {
          color: #ddd;
          text-decoration: none;
        }

        .tires-top a:hover {
          color: #ff702d;
        }

        .tires-city {
          color: #ff702d;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .tires-intro {
          padding: 55px 0 40px;
        }

        .tires-eyebrow {
          color: #ff702d;
          font-size: 13px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .tires-title {
          margin: 12px 0;
          color: #fff;
          font-size: clamp(36px, 7vw, 64px);
          line-height: 1.08;
          font-weight: 900;
          letter-spacing: -1px;
        }

        .tires-title span {
          color: #ff702d;
        }

        .tires-description {
          max-width: 650px;
          margin: 16px 0;
          color: #b5b5b5;
          font-size: 17px;
          line-height: 1.7;
        }

        .tires-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 22px;
        }

        .tires-tag {
          padding: 8px 15px;
          border: 1px solid #383838;
          border-radius: 30px;
          background: #222;
          color: #ddd;
          font-size: 13px;
        }

        .tires-filters {
          padding: 23px;
          margin-bottom: 32px;
          background: #1c1c1c;
          border: 1px solid #353535;
          border-radius: 17px;
        }

        .tires-filter-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }

        .tires-filter-heading h2 {
          margin: 0;
          font-size: 22px;
          font-weight: 800;
          color: #fff;
        }

        .tires-reset {
          border: 0;
          background: transparent;
          color: #ff884d;
          font-size: 14px;
          cursor: pointer;
        }

        .tires-filter-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 15px;
        }

        .tires-field label {
          display: block;
          margin-bottom: 8px;
          color: #bdbdbd;
          font-size: 14px;
        }

        .tires-field input,
        .tires-field select {
          display: block;
          width: 100%;
          min-width: 0;
          height: 49px;
          padding: 0 12px;
          border: 1px solid #454545;
          border-radius: 10px;
          background: #303030;
          color: #fff;
          font-family: Arial, sans-serif;
          font-size: 15px;
        }

        .tires-field input:focus,
        .tires-field select:focus {
          outline: 2px solid #ff702d;
          outline-offset: 1px;
        }

        .tires-results-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin: 0 0 20px;
        }

        .tires-results-heading h2 {
          margin: 0;
          font-size: 25px;
          font-weight: 800;
        }

        .tires-count {
          color: #aaa;
          font-size: 14px;
        }

        .tires-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          align-items: stretch;
          gap: 22px;
        }

        .tire-card {
          min-width: 0;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          border: 1px solid #383838;
          border-radius: 17px;
          background: #1c1c1c;
        }

        /* ФОТОГРАФІЯ: ФІКСОВАНИЙ РОЗМІР 120 × 120 */
        .tire-photo-area {
          width: 100%;
          height: 155px;
          min-height: 155px;
          max-height: 155px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 12px;
          overflow-x: auto;
          overflow-y: hidden;
          background: #151515;
        }

        .tire-photo-frame {
          width: 130px;
          min-width: 130px;
          max-width: 130px;
          height: 130px;
          flex: 0 0 130px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        .tire-photo {
          display: block;
          width: 120px !important;
          min-width: 120px !important;
          max-width: 120px !important;
          height: 120px !important;
          min-height: 120px !important;
          max-height: 120px !important;
          object-fit: contain !important;
          object-position: center;
          margin: 0 auto;
        }

        .tire-no-photo {
          width: 100%;
          height: 155px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #252525;
          color: #999;
          font-size: 14px;
        }

        .tire-content {
          display: flex;
          flex: 1;
          flex-direction: column;
          padding: 20px;
        }

        .tire-name-row {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 8px;
        }

        .tire-name {
          margin: 0;
          color: #fff;
          font-size: 22px;
          font-weight: 800;
          line-height: 1.25;
          overflow-wrap: anywhere;
        }

        .tire-sold {
          flex-shrink: 0;
          padding: 5px 8px;
          border: 1px solid #743b3b;
          border-radius: 7px;
          background: #451e1e;
          color: #ff9292;
          font-size: 11px;
          font-weight: 800;
        }

        .tire-size {
          display: inline-block;
          align-self: flex-start;
          margin-top: 13px;
          padding: 8px 12px;
          border: 1px solid #80421f;
          border-radius: 8px;
          background: #352015;
          color: #ff9a67;
          font-size: 16px;
          font-weight: 800;
        }

        .tire-specs {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
          margin-top: 18px;
        }

        .tire-spec {
          min-width: 0;
          padding: 12px;
          border-radius: 10px;
          background: #292929;
        }

        .tire-spec-label {
          color: #aaa;
          font-size: 12px;
        }

        .tire-spec-value {
          margin-top: 4px;
          color: #fff;
          font-size: 15px;
          font-weight: 700;
          overflow-wrap: anywhere;
        }

        .tire-spec-wide {
          grid-column: 1 / -1;
        }

        .tire-quantity-sold {
          color: #ff7777;
        }

        .tire-description {
          margin: 17px 0 0;
          color: #bdbdbd;
          font-size: 14px;
          line-height: 1.7;
          white-space: pre-line;
          overflow-wrap: anywhere;
        }

        .tire-bottom {
          margin-top: auto;
          padding-top: 22px;
        }

        .tire-price-label {
          color: #999;
          font-size: 13px;
        }

        .tire-price {
          margin-top: 3px;
          color: #fff;
          font-size: 30px;
          font-weight: 900;
          line-height: 1.2;
        }

        .tire-call {
          display: block;
          width: 100%;
          margin-top: 17px;
          padding: 15px 12px;
          border-radius: 11px;
          background: #ed681f;
          color: #fff !important;
          text-align: center;
          text-decoration: none !important;
          font-size: 16px;
          font-weight: 800;
        }

        .tire-call:hover {
          background: #ff7b36;
        }

        .tire-call-disabled {
          background: #333;
          color: #999 !important;
          cursor: not-allowed;
        }

        .tires-message {
          padding: 45px 20px;
          border: 1px solid #383838;
          border-radius: 16px;
          background: #1c1c1c;
          text-align: center;
        }

        .tires-message h2 {
          margin: 10px 0;
          font-size: 24px;
        }

        .tires-message p {
          color: #aaa;
          font-size: 15px;
        }

        .tires-retry {
          margin-top: 15px;
          padding: 12px 22px;
          border: 0;
          border-radius: 10px;
          background: #ed681f;
          color: #fff;
          font-size: 15px;
          font-weight: 800;
          cursor: pointer;
        }

        .tires-contact {
          margin-top: 55px;
          padding: 35px 20px;
          border: 1px solid #383838;
          border-radius: 17px;
          background: #1c1c1c;
          text-align: center;
        }

        .tires-contact h2 {
          margin: 10px 0;
          font-size: 28px;
        }

        .tires-contact p {
          color: #aaa;
          font-size: 15px;
        }

        .tires-contact-links {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 22px;
        }

        .tires-contact-links a {
          display: inline-block;
          padding: 14px 22px;
          border-radius: 10px;
          background: #ed681f;
          color: #fff !important;
          text-decoration: none !important;
          font-weight: 800;
        }

        .tires-contact-links a:last-child {
          background: #353535;
        }

        .tires-footer {
          padding: 35px 10px 10px;
          color: #888;
          text-align: center;
          font-size: 13px;
        }

        .tires-footer p {
          margin: 7px 0;
        }

        @media (max-width: 800px) {
          .tires-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .tires-filter-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 560px) {
          .tires-container {
            padding: 19px 15px 30px;
          }

          .tires-intro {
            padding: 38px 0 30px;
          }

          .tires-title {
            font-size: 39px;
          }

          .tires-description {
            font-size: 16px;
          }

          .tires-filters {
            padding: 17px;
            margin-bottom: 27px;
          }

          .tires-filter-heading h2 {
            font-size: 20px;
          }

          .tires-filter-grid {
            grid-template-columns: 1fr;
            gap: 13px;
          }

          .tires-field input,
          .tires-field select {
            height: 49px;
            font-size: 16px;
          }

          .tires-grid {
            grid-template-columns: 1fr;
            gap: 19px;
          }

          .tire-photo-area {
            height: 155px;
            min-height: 155px;
            max-height: 155px;
          }

          .tire-content {
            padding: 19px;
          }

          .tire-name {
            font-size: 23px;
          }

          .tire-spec-value {
            font-size: 15px;
          }

          .tires-results-heading h2 {
            font-size: 21px;
          }

          .tires-contact {
            padding: 28px 17px;
          }

          .tires-contact h2 {
            font-size: 24px;
          }

          .tires-contact-links {
            flex-direction: column;
          }

          .tires-contact-links a {
            width: 100%;
          }
        }
      `}</style>

      <div className="tires-container">

        {/* Верхня панель */}
        <div className="tires-top">
          <a href="/">← На головну</a>
          <span className="tires-city">ПОЛТАВА</span>
        </div>

        {/* Заголовок */}
        <section className="tires-intro">
          <p className="tires-eyebrow">ШИНОМОНТАЖ НА ПОДОЛІ</p>

          <h1 className="tires-title">
            КАТАЛОГ <span>ШИН</span>
          </h1>

          <p className="tires-description">
            Підбирайте якісні вживані шини за вигідними цінами.
            Переглядайте пропозиції та телефонуйте нам.
          </p>

          <div className="tires-tags">
            <span className="tires-tag">Перевірені шини</span>
            <span className="tires-tag">Вигідні ціни</span>
            <span className="tires-tag">Полтава</span>
          </div>
        </section>

        {/* Фільтри */}
        <section className="tires-filters">
          <div className="tires-filter-heading">
            <h2>Знайти шини</h2>

            <button
              type="button"
              className="tires-reset"
              onClick={resetFilters}
            >
              Скинути фільтри
            </button>
          </div>

          <div className="tires-filter-grid">
            <div className="tires-field">
              <label htmlFor="tire-brand">Марка</label>
              <select
                id="tire-brand"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
              >
                {brands.map((item) => (
                  <option key={item} value={item}>
                    {item === "Усі" ? "Усі марки" : item}
                  </option>
                ))}
              </select>
            </div>

            <div className="tires-field">
              <label htmlFor="tire-size">Розмір</label>
              <input
                id="tire-size"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                placeholder="205/55 R16"
              />
            </div>

            <div className="tires-field">
              <label htmlFor="tire-season">Сезон</label>
              <select
                id="tire-season"
                value={season}
                onChange={(e) => setSeason(e.target.value)}
              >
                <option value="Усі">Усі сезони</option>
                <option value="Літні">Літні</option>
                <option value="Зимові">Зимові</option>
                <option value="Всесезонні">Всесезонні</option>
              </select>
            </div>

            <div className="tires-field">
              <label htmlFor="tire-sort">Сортування</label>
              <select
                id="tire-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="newest">Спочатку нові</option>
                <option value="cheap">Від дешевих</option>
                <option value="expensive">Від дорогих</option>
              </select>
            </div>
          </div>
        </section>

        {/* Результати */}
        {!loading && !error && (
          <div className="tires-results-heading">
            <h2>Наші пропозиції</h2>
            <span className="tires-count">
              Знайдено: {filteredTires.length}
            </span>
          </div>
        )}

        {/* Завантаження */}
        {loading && (
          <div className="tires-message">
            <p>Завантаження оголошень...</p>
          </div>
        )}

        {/* Помилка */}
        {error && (
          <div className="tires-message">
            <h2>Не вдалося завантажити шини</h2>
            <p>{error}</p>
            <button
              type="button"
              className="tires-retry"
              onClick={loadTires}
            >
              Спробувати ще раз
            </button>
          </div>
        )}

        {/* Порожній каталог */}
        {!loading && !error && tires.length === 0 && (
          <div className="tires-message">
            <div style={{ fontSize: 42 }}>🚗</div>
            <h2>Поки що немає оголошень</h2>
            <p>Нові пропозиції незабаром з'являться тут.</p>
          </div>
        )}

        {/* Немає результатів пошуку */}
        {!loading && !error && tires.length > 0 && filteredTires.length === 0 && (
          <div className="tires-message">
            <div style={{ fontSize: 42 }}>🔎</div>
            <h2>Шини не знайдено</h2>
            <p>Спробуйте змінити параметри пошуку.</p>
            <button
              type="button"
              className="tires-retry"
              onClick={resetFilters}
            >
              Показати всі шини
            </button>
          </div>
        )}

        {/* Картки шин */}
        {!loading && !error && filteredTires.length > 0 && (
          <div className="tires-grid">
            {filteredTires.map((tire) => {
              const images = (tire.image_urls || []).filter(Boolean);
              const sold = Number(tire.quantity ?? 1) <= 0;

              return (
                <article className="tire-card" key={tire.id}>

                  {/* Фотографії */}
                  {images.length > 0 ? (
                    <div className="tire-photo-area">
                      {images.map((url, index) => (
                        <div
                          className="tire-photo-frame"
                          key={`${tire.id}-${index}`}
                        >
                          <img
                            className="tire-photo"
                            src={url}
                            alt={`${tire.brand || "Шина"} ${tire.model || ""}`}
                            loading="lazy"
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="tire-no-photo">
                      Фотографії відсутні
                    </div>
                  )}

                  <div className="tire-content">

                    {/* Назва */}
                    <div className="tire-name-row">
                      <h2 className="tire-name">
                        {tire.brand || "Шина"} {tire.model || ""}
                      </h2>

                      {sold && (
                        <span className="tire-sold">ПРОДАНО</span>
                      )}
                    </div>

                    {/* Розмір */}
                    <span className="tire-size">
                      {tire.size || "Розмір не вказано"}
                    </span>

                    {/* Характеристики */}
                    <div className="tire-specs">
                      <div className="tire-spec">
                        <div className="tire-spec-label">Сезон</div>
                        <div className="tire-spec-value">
                          {seasonLabel(tire.season)}
                        </div>
                      </div>

                      <div className="tire-spec">
                        <div className="tire-spec-label">Стан</div>
                        <div className="tire-spec-value">
                          {tire.condition || "Не вказано"}
                        </div>
                      </div>

                      {tire.tread_depth !== null && tire.tread_depth !== undefined && (
                        <div className="tire-spec">
                          <div className="tire-spec-label">Протектор</div>
                          <div className="tire-spec-value">
                            {tire.tread_depth} мм
                          </div>
                        </div>
                      )}

                      {tire.year && (
                        <div className="tire-spec">
                          <div className="tire-spec-label">Рік випуску</div>
                          <div className="tire-spec-value">
                            {tire.year}
                          </div>
                        </div>
                      )}

                      <div className="tire-spec tire-spec-wide">
                        <div className="tire-spec-label">Наявність</div>
                        <div className={`tire-spec-value ${sold ? "tire-quantity-sold" : ""}`}>
                          {sold ? "Немає в наявності" : `${tire.quantity ?? 1} шт.`}
                        </div>
                      </div>
                    </div>

                    {/* Опис */}
                    {tire.description && (
                      <p className="tire-description">
                        {tire.description}
                      </p>
                    )}

                    {/* Ціна та телефон */}
                    <div className="tire-bottom">
                      <div className="tire-price-label">Вартість</div>

                      <div className="tire-price">
                        {money(tire.price)} грн
                      </div>

                      <a
                        href={sold ? undefined : `tel:${phone(tire.contact_phone)}`}
                        aria-disabled={sold}
                        className={`tire-call ${sold ? "tire-call-disabled" : ""}`}
                        onClick={sold ? (e) => e.preventDefault() : undefined}
                      >
                        {sold ? "Немає в наявності" : "☎ Зателефонувати"}
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Контакти */}
        <section className="tires-contact">
          <p className="tires-eyebrow">ШИНОМОНТАЖ НА ПОДОЛІ</p>

          <h2>Потрібна консультація?</h2>

          <p>
            Зателефонуйте нам — допоможемо з вибором шин.
          </p>

          <div className="tires-contact-links">
            <a href="tel:0664263392">066 426 33 92</a>
            <a href="tel:0503041118">050 304 11 18</a>
          </div>
        </section>

        {/* Підвал */}
        <footer className="tires-footer">
          <p><strong>Шиномонтаж на Подолі · Полтава</strong></p>
          <p>Щодня з 08:00 до 18:00</p>
          <p>© {new Date().getFullYear()} Усі права захищені</p>
        </footer>

      </div>
    </main>
  );
}
