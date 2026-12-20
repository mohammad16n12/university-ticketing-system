import { create } from "zustand";

type ThemeMode = "dark" | "light";

interface ThemeState {
  theme: ThemeMode;
  toggleTheme: () => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: (localStorage.getItem("nit_theme") as ThemeMode) || "dark",
  toggleTheme: () =>
    set((state) => {
      const nextTheme: ThemeMode = state.theme === "dark" ? "light" : "dark";
      localStorage.setItem("nit_theme", nextTheme);
      return { theme: nextTheme };
    }),
}));
