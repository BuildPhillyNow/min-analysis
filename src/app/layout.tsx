import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import localFont from "next/font/local";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import evidence from "@/data/generated/min-evidence.json";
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
  title: "The MIN Overlay: Housing Proposals and Affordable Units | Build Philly Now",
  description:
    `Philadelphia's Mixed Income Neighborhoods overlay has produced 19 affordable units in four years, and its payment option has raised nothing. Since it took effect, only ${evidence.zoning.kpi.private} privately financed projects of 10 or more homes filed under its rules have received zoning permits inside it. Homes in zoning permits there fell more than in comparable parts of the city, most of all in University City. An analysis by Build Philly Now.`,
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
