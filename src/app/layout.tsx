import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "next-themes";
import { RainEffect } from "@/components/effects/RainEffect";
import { ScrollToTop } from "@/components/effects/ScrollToTop";
import { EnergySaverProvider } from "@/lib/energy-saver";
import { EnergySaverIndicator } from "@/components/effects/EnergySaverIndicator";
import { SessionProvider } from "@/components/auth/SessionProvider";

// Root layout with cyberpunk effects and theme support - ArtNext

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "ArtNext // Цифровой Блог",
    template: "%s | ArtNext"
  },
  description: "Киберпанк блог о технологиях, коде и цифровом будущем. Здесь технологии встречаются с творчеством.",
  keywords: ["блог", "технологии", "киберпанк", "программирование", "AI", "веб-разработка"],
  authors: [{ name: "Farid Leonov" }],
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "ArtNext // Цифровой Блог",
    description: "Киберпанк блог о технологиях и цифровом будущем",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          storageKey="artnext-theme"
        >
          <SessionProvider>
            <EnergySaverProvider>
            {/* Matrix Rain Canvas */}
            <RainEffect />

            {/* Grid Background */}
            <div className="grid-bg" />

            {/* Scanlines */}
            <div className="scanlines" />

            {/* Main Content */}
            <div className="relative z-10 min-h-screen">
              {children}
            </div>

            {/* Scroll to Top Button */}
            <ScrollToTop />

            {/* Energy Saver Indicator */}
            <EnergySaverIndicator />

            <Toaster />
          </EnergySaverProvider>
          </SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
