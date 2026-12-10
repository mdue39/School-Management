import "./globals.css";
import type { ReactNode } from "react";
import { Public_Sans, Source_Serif_4 } from "next/font/google";
import Sidebar from "../components/Sidebar";

// next/font downloads the fonts at build time and serves them from your own site.
// "variable" exposes each one as a CSS variable that tailwind.config.cjs uses.
const sans = Public_Sans({ subsets: ["latin"], variable: "--font-sans" });
const serif = Source_Serif_4({ subsets: ["latin"], variable: "--font-serif" });

export const metadata = {
  title: { default: "School Management", template: "%s · School Management" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      {/* suppressHydrationWarning hides the harmless Grammarly warning you saw earlier */}
      <body suppressHydrationWarning className="md:flex md:min-h-screen">
        <Sidebar />
        <main className="min-w-0 flex-1 px-5 py-8 md:px-10">
          <div className="mx-auto max-w-5xl">{children}</div>
        </main>
      </body>
    </html>
  );
}