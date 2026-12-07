import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "School Management System",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
     <body suppressHydrationWarning className="bg-gray-50 text-gray-900">
        <main className="mx-auto max-w-3xl p-6">{children}</main>
      </body>
    </html>
  );
}