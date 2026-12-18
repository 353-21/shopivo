import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shopivo — Kendi mağazanı kur",
    description: "Kendi dijital mağazanı oluştur, ürünlerini yayınla ve siparişlerini yönet."
    };

    export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
      return <html lang="tr"><body>{children}</body></html>;
      }
      