import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";
import "./globals.css";
import BottomNav from "@/components/layout/BottomNav";
import I18nProvider from "@/components/i18n/I18nProvider";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import ThemeToggle from "@/components/ui/ThemeToggle";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Metro Milano Trainer",
  description: "Impara la metropolitana di Milano in modo visivo e interattivo",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it" className={`${spaceGrotesk.variable} h-full antialiased`}>
      {/*
        Script anti-FOUC: applica la classe `light` all'html prima che
        React idri, così non c'è flash dal tema dark a quello chiaro.
        Deve essere il primo script dell'head, senza defer/async.
      */}
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('metro-theme');if(t==='light')document.documentElement.classList.add('light');}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-bg text-text-primary">
        <I18nProvider>
          {/* ── Top-right overlay: ThemeToggle + LanguageSwitcher ── */}
          <div className="fixed top-3 right-3 z-50 flex items-center gap-1
                          rounded-xl border border-white/[0.05] bg-surface/75
                          backdrop-blur-sm p-1">
            <ThemeToggle />
            <LanguageSwitcher />
          </div>

          <main className="flex flex-col flex-1 pb-20">
            {children}
          </main>
          <BottomNav />
        </I18nProvider>
      </body>
    </html>
  );
}
