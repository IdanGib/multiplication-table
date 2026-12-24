// What people choose on the settings page. It stays on this device, and every page of the site uses it.
import { findTheme, themeStyle } from "./themes";

export interface Settings {
  /**
   * Whether the sheet stretches and bounces. Not named `elastic`: under that name, devices still hold a `true`
   * that nobody chose, saved along with a color while elasticity was on by default.
   */
  elasticity: boolean;
  /** The id of a theme in themes.ts. */
  theme: string;
}

const STORAGE_KEY = "multiplication-table";

// Browsers can block storage. Choices then last until the page closes.
function read(): Partial<Settings> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") ?? {};
  } catch {
    return {};
  }
}

export function loadSettings(): Settings {
  const { elasticity = false, theme } = read();
  return { elasticity, theme: findTheme(theme).id };
}

export function saveSettings(settings: Settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {}
}

export function applyTheme({ theme }: Settings) {
  document.documentElement.style.cssText = themeStyle(findTheme(theme));
}
