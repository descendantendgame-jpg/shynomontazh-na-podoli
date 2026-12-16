
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Шиномонтаж на Подолі — Полтава",
  description: "Професійний шиномонтаж у Полтаві. Запис онлайн щодня з 08:00 до 18:00."
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uk">
      <body>{children}</body>
    </html>
  );
}
