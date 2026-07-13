import { Playfair_Display, Outfit } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "../context/AuthContext.js";
import AppWrapper from "./AppWrapper.js";

// Load Google Fonts dynamically and set CSS variables
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

// Global SEO Metadata Config
export const metadata = {
  title: "Crafty Nari | Premium Custom Handmade Resin Frames & Flower Bouquets",
  description: "Explore Crafty Nari for customizable resin frames, eternal crochet bouquets, aesthetic hair clips, and handmade gifts. Shop local, customizable, high-end goodies in India.",
  metadataBase: new URL("https://craftynari.com"),
  openGraph: {
    title: "Crafty Nari | Premium Custom Handmade Resin Frames & Flowers",
    description: "Personalized resin preservation and eternal crochet flower bouquets. Order customized gifts with fast shipping across India.",
    url: "https://craftynari.com",
    siteName: "Crafty Nari",
    locale: "en_IN",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${playfair.variable} ${outfit.variable}`}>
      <head>
        <link rel="icon" href="/logo.jpeg" />
      </head>
      <body>
        <AuthProvider>
          <AppWrapper>{children}</AppWrapper>
        </AuthProvider>
      </body>
    </html>
  );
}
