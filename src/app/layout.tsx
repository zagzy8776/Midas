import type { Metadata, Viewport } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { CurrencyProvider } from "@/components/currency/CurrencyProvider";
import SecurityGuard from "@/components/layout/SecurityGuard";
import PushProvider from "@/components/notifications/PushProvider";

const displayFont = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const bodyFont = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const SITE_NAME = "MIDAS";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const SITE_IMAGE = `${SITE_URL}/og-image.png`;

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Fashion, Bags, Shoes & Accessories`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "MIDAS is an independent online marketplace for on-trend fashion, bags, shoes, and accessories at everyday prices. New drops added daily, with fast worldwide shipping and easy 30-day returns.",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Fashion, Bags, Shoes & Accessories`,
    description:
      "On-trend fashion, bags, shoes, and accessories at everyday prices — new drops daily.",
    images: [{ url: SITE_IMAGE, width: 1200, height: 630, alt: `${SITE_NAME} homepage` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Fashion, Bags, Shoes & Accessories`,
    description:
      "On-trend fashion, bags, shoes, and accessories at everyday prices — new drops daily.",
    images: [SITE_IMAGE],
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${displayFont.variable} ${bodyFont.variable}`}
    >
      <body className="min-h-full flex flex-col bg-paper text-ink">
        <PushProvider>
          <CurrencyProvider>
            <CartProvider>{children}</CartProvider>
          </CurrencyProvider>
        </PushProvider>
        <SecurityGuard />
      </body>
    </html>
  );
}

