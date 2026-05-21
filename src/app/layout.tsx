import { ThemeProvider } from "@/components/providers/theme-provider";

import type { Metadata } from "next";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  title: "Rixto Gestor",
  description: "Gestão de torneios esportivos com placar ao vivo.",
  metadataBase: new URL(siteUrl),
  icons: {
    icon: "/icon.png",
    shortcut: "/icon.png",
    apple: "/icon.png",
  },
  openGraph: {
    title: "Rixto Gestor",
    description: "Gestão de torneios esportivos com placar ao vivo.",
    images: [
      {
        url: "/opengraph-image.png",
        width: 1536,
        height: 1536,
        alt: "Rixto Gestor",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rixto Gestor",
    description: "Gestão de torneios esportivos com placar ao vivo.",
    images: ["/opengraph-image.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className="min-h-screen bg-app text-app antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
