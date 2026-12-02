import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";

export type Theme = "light" | "dark";
export type ThemePreference = Theme | "system";

const CONSULTA_MODO_OSCURO = "(prefers-color-scheme: dark)";

interface ThemeContextValue {
  theme: Theme;
  preference: ThemePreference;
  setTheme: (theme: ThemePreference) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function leerModoOscuro() {
  return window.matchMedia(CONSULTA_MODO_OSCURO).matches;
}

function observarTemaDelDispositivo(actualizar: () => void) {
  const consulta = window.matchMedia(CONSULTA_MODO_OSCURO);
  consulta.addEventListener("change", actualizar);
  return () => consulta.removeEventListener("change", actualizar);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState<ThemePreference>("system");
  const systemDark = useSyncExternalStore(
    observarTemaDelDispositivo,
    leerModoOscuro,
    () => false,
  );
  const theme: Theme =
    preference === "system" ? (systemDark ? "dark" : "light") : preference;

  useEffect(() => {
    const raiz = document.documentElement;
    raiz.classList.toggle("dark", theme === "dark");
    raiz.style.colorScheme = theme;
  }, [theme]);

  const setThemePreference = (nuevo: ThemePreference) => setPreference(nuevo);
  const toggleTheme = () => setPreference(theme === "dark" ? "light" : "dark");

  return (
    <ThemeContext.Provider
      value={{ theme, preference, setTheme: setThemePreference, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const contexto = useContext(ThemeContext);
  if (!contexto) {
    throw new Error("useTheme debe usarse dentro de <ThemeProvider>.");
  }
  return contexto;
}
