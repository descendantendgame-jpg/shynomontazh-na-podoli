
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Шиномонтаж на Подолі | Полтава — Шини та послуги",
  verification: {
  google: "j7NXx0TMcBhd7y1FuHDVkOmBcdxYfptq8GQCjuhl99M",
},
  description:
    "Шиномонтаж на Подолі у Полтаві. Шиномонтаж, балансування, правка дисків, ремонт шин та продаж вживаних шин. Запис щодня з 08:00 до 18:00.",
  applicationName: "Шиномонтаж на Подолі",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Шиномонтаж на Подолі — Полтава",
    description:
      "Шиномонтаж, ремонт дисків та каталог вживаних шин у Полтаві.",
    locale: "uk_UA",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#101010",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uk">
      <body className="min-h-screen w-full overflow-x-hidden bg-[#101010] text-white antialiased">
        {children}
      </body>
    </html>
  );
}

