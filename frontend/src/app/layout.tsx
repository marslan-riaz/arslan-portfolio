import type { Metadata, Viewport } from "next";
import { Hubot_Sans, Mona_Sans, Instrument_Serif, Geist_Mono } from "next/font/google";
import "./globals.css";
import site from "@/data/site.json";
import { withYears } from "@/lib/experience";

const hubot = Hubot_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--font-hubot" });
const mona = Mona_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--font-mona" });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: "italic", variable: "--font-instrument" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.seo.title,
  description: site.seo.description,
  openGraph: {
    title: site.seo.title,
    description: withYears(site.seo.ogDescription),
    images: ["/icon.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#1c1c1c",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${hubot.variable} ${mona.variable} ${instrument.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
