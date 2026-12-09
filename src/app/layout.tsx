import type { Metadata, Viewport } from "next";
import { DEFAULT_WEDDING_CONFIG as C } from "@/config/wedding.config";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";
import "./neo-adat.css";

// Path relatif terhadap metadataBase (sudah memuat /<nama-repo>/), jadi tanpa asset() agar basePath tidak dobel
const OG_IMAGE = "images/og-cover.jpg?v=1";

export const metadata: Metadata = {
  // Alamat situs (diisi workflow deploy) agar pratinjau tautan WhatsApp memakai URL lengkap.
  metadataBase: new URL(`${(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "")}/`),
  title: `${C.coupleTitle} ${C.brideNickname} & ${C.groomNickname}`,
  description: `Undangan pernikahan ${C.brideNickname} & ${C.groomNickname}. ${C.events[0]?.dateLabel ?? ""}`,
  openGraph: {
    title: `${C.coupleTitle} ${C.brideNickname} & ${C.groomNickname}`,
    description: C.introText,
    // Kartu pratinjau 1200×630 (foto + nama + tanggal) agar tampil besar & utuh di WhatsApp
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: `${C.brideNickname} & ${C.groomNickname}` }],
    type: "website",
    locale: "id_ID",
  },
  twitter: { card: "summary_large_image", images: [OG_IMAGE] },
};

export const viewport: Viewport = {
  themeColor: C.theme.bgPrimary,
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${fontVariables} antialiased`}>
      <body className="min-h-svh">{children}</body>
    </html>
  );
}
