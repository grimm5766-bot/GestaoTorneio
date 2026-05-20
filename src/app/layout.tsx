import { ThemeProvider } from "@/components/providers/theme-provider";

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rixto Gestor",
  description: "Gestão de torneios esportivos com placar ao vivo.",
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
