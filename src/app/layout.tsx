import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter, PT_Sans } from "next/font/google";
import "./globals.css";
import "./themes.css";
import { Toaster } from "@/components/ui/sonner";
import { RainEffect } from "@/components/effects/RainEffect";
import { ScrollToTop } from "@/components/effects/ScrollToTop";
import { EnergySaverProvider } from "@/lib/energy-saver";
import { EnergySaverIndicator } from "@/components/effects/EnergySaverIndicator";
import { SessionProvider } from "@/components/auth/SessionProvider";
import { ClientThemeWrapper } from "@/components/blog/ClientThemeWrapper";
import { ThemeEffects } from "@/components/effects/ThemeEffects";
import { db } from "@/lib/db";

// Root layout with multi-theme support - ArtNext

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Inter font for minimal theme
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// PT Sans for classic theme
const ptSans = PT_Sans({
  variable: "--font-pt-sans",
  subsets: ["latin"],
  weight: ["400", "700"],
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

// Load theme settings from database
async function getThemeSettings() {
  try {
    const [themeStyleSetting, colorModeSetting] = await Promise.all([
      db.setting.findUnique({ where: { key: 'theme_style' } }),
      db.setting.findUnique({ where: { key: 'color_mode' } })
    ])
    
    return {
      themeStyle: themeStyleSetting?.value || 'cyberpunk',
      colorMode: colorModeSetting?.value || 'dark'
    }
  } catch {
    return {
      themeStyle: 'cyberpunk',
      colorMode: 'dark'
    }
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const themeSettings = await getThemeSettings()

  return (
    <html lang="ru" suppressHydrationWarning className={`theme-${themeSettings.themeStyle} ${themeSettings.colorMode}`}>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${inter.variable} ${ptSans.variable} antialiased`}
      >
        <ClientThemeWrapper 
          initialThemeStyle={themeSettings.themeStyle}
          initialColorMode={themeSettings.colorMode}
        >
          <SessionProvider>
            <EnergySaverProvider>
            {/* Matrix Rain Canvas - only for cyberpunk theme */}
            <RainEffect />

            {/* Grid Background & Scanlines - only for cyberpunk theme */}
            <ThemeEffects />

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
        </ClientThemeWrapper>
      </body>
    </html>
  );
}
