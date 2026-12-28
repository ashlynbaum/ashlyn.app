import type { Metadata, Viewport } from "next";
import { Martian_Mono, Newsreader, Schibsted_Grotesk } from "next/font/google";
import { HomeReturn } from "@/components/HomeReturn";
import { site } from "@/lib/site";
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
  alternates: { canonical: "/" },
  title: site.ui.metaTitle,
  description: site.ui.metaDescription,
  openGraph: {
    title: site.ui.metaTitle,
    description: site.ui.metaDescription,
    url: "https://ashlyn.app",
    siteName: site.ui.metaTitle,
    type: "website",
    images: [{ url: "/assets/desk-front.jpg", width: 3840, height: 2160, alt: site.ui.deskFrontAlt }],
  },
  twitter: {
    card: "summary_large_image",
    title: site.ui.metaTitle,
    description: site.ui.metaDescription,
    images: ["/assets/desk-front.jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${schibsted.variable} ${martian.variable} ${newsreader.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: site.ui.brand,
              url: "https://ashlyn.app",
              jobTitle: "Product leader",
              description: site.ui.metaDescription,
              email: `mailto:${site.ui.emailDisplay}`,
              address: {
                "@type": "PostalAddress",
                addressLocality: "Austin",
                addressRegion: "TX",
                addressCountry: "US",
              },
              worksFor: {
                "@type": "Organization",
                name: "Valley AI",
                url: "https://valleyai.pro",
              },
              sameAs: [site.copy.contact.links.linkedin, site.copy.contact.links.github],
            }),
          }}
        />
        <HomeReturn />
        {children}
      </body>
    </html>
  );
}
