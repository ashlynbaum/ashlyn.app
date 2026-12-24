import type { Metadata, Viewport } from "next";
import { Martian_Mono, Newsreader, Schibsted_Grotesk } from "next/font/google";
import { HomeReturn } from "@/components/HomeReturn";
import { shareFor } from "@/lib/share";
import "./globals.css";

const schibsted = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-schibsted",
});

const martian = Martian_Mono({
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
  variable: "--font-martian",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-newsreader",
});

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://ashlyn.app"),
  ...shareFor("/"),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${schibsted.variable} ${martian.variable} ${newsreader.variable}`}>
      <head>
        <link rel="preload" as="image" href="/assets/desk-top.jpg" />
        <link rel="preload" as="image" href="/assets/desk-front.jpg" />
      </head>
      <body>
        <HomeReturn />
        {children}
      </body>
    </html>
  );
}
