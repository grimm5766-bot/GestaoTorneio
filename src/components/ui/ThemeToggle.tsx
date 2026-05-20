"use client";

import { useTheme } from "@/components/providers/theme-provider";

import { Button } from "./Button";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <Button type="button" variant="secondary" onClick={toggleTheme}>
      {theme === "light" ? "Modo escuro" : "Modo claro"}
    </Button>
  );
}
