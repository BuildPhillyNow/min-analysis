import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import localFont from "next/font/local";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import "./globals.css";

// BPN brand fonts (brand-kit SKILL.md): Brother 1816 Bold for titles, Plus Jakarta Sans for text.
const brother = localFont({
  src: "../fonts/Brother1816-Bold.otf",
  weight: "700",
  variable: "--font-brother",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: "The MIN Overlay: Housing Starts and Affordable Units | Build Philly Now",
  description:
    "Philadelphia's Mixed Income Neighborhoods overlay has produced 19 affordable units in four years. Its payment option has raised nothing. Housing project starts inside it fell about as much as in comparable parts of the city, except in University City, where they fell far more than in Center City. An analysis by Build Philly Now.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${brother.variable} ${jakarta.variable}`}>
      <body className="font-(family-name:--font-body) bg-bpn-cream text-bpn-ink antialiased">
        <SiteHeader />
        <main className="min-h-screen">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
