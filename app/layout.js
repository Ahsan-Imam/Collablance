import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import CookieConsent from "@/components/CookieConsent/CookieConsent";
import Analytics from "@/components/Analytics/Analytics";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

// Headings, and figures (money, percentages, counts)
const display = Space_Grotesk({ variable: "--font-display", subsets: ["latin"], display: "swap" });
const figures = JetBrains_Mono({ variable: "--font-figures", subsets: ["latin"], display: "swap" });

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://collablance.vercel.app'),
  title: "CollabLance — Freelancer Teams, Better Together",
  description:
    "Form freelancer teams, pitch clients together, and agree payment splits before work starts. India's platform for collaborative freelancing.",
  keywords: [
    "freelancer",
    "team",
    "collaboration",
    "India",
    "freelancing platform",
    "team freelancing",
  ],
  // No title or description here, so each page's own fill its link preview
  openGraph: {
    siteName: "CollabLance",
    type: "website",
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image" },
  // Google Search Console ownership check; public by design
  verification: { google: "DOlpBNiwG-xqkXMQy-gpC0mQkaiLHrwGoPKbxBUkWls" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable} ${figures.variable}`}>
      <body>
        <Navbar />
        <main style={{ paddingTop: "4rem" }}>{children}</main>
        <Footer />
        <CookieConsent />
        <Analytics />
      </body>
    </html>
  );
}
