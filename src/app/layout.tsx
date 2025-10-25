import "./globals.css";
import type { Metadata } from "next";
import { ReactNode } from "react";
import { Inter } from "next/font/google";
import { Providers } from "@/components/Providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Agentic Trading Intelligence",
  description:
    "Institutional-grade trading AI assistant with real-time order flow analytics and autonomous execution."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} bg-surface-50`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
