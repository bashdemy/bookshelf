import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SessionProvider from '@/components/SessionProvider';
import MobileBottomNav from '@/components/MobileBottomNav';
import SmoothScroll from '@/components/SmoothScroll';

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#FAF6F7",
};

export const metadata: Metadata = {
  title: "Bookshelf — Personal Literary Archive",
  description: "A curated personal bookshelf to track books and articles you've read, explore your physical collection, and view reading habits.",
  icons: {
    icon: [
      { url: '/flower.svg', type: 'image/svg+xml' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${dmSans.variable} ${cormorant.variable} antialiased`}
      >
        <SmoothScroll />
        <SessionProvider>
          <div className="flex min-h-screen flex-col pb-24 md:pb-0">
            <Header />
            <div className="flex-1">
              {children}
            </div>
            <Footer />
            <MobileBottomNav />
          </div>
        </SessionProvider>
      </body>
    </html>
  );
}
