// What people choose on the settings page. It stays on this device, and every page of the site uses it.
import { findTheme, themeStyle } from "./themes";

export interface Settings {
  /** Whether the sheet stretches and bounces. */
  elastic: boolean;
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
  const { elastic = true, theme } = read();
  return { elastic, theme: findTheme(theme).id };
}

/** Saves only what someone chose, so everything else follows the defaults above, also when they change. */
export function saveSettings(choice: Partial<Settings>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...read(), ...choice }));
  } catch {}
}

export function applyTheme({ theme }: Settings) {
  document.documentElement.style.cssText = themeStyle(findTheme(theme));
}
