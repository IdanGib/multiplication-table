// What people choose on the settings page. It stays on this device, and every page of the site uses it.
import { isTheme, THEMES, themeStyle, type Theme } from "./themes";

export interface Settings {
  /** Whether the sheet stretches and bounces. */
  elastic: boolean;
  theme: Theme;
}

/** What the device keeps: only what someone chose. */
export interface Choices {
  elastic: boolean;
  /** The id of the chosen theme. */
  theme: string;
  /** The person's own theme. */
  own: Theme;
}

const STORAGE_KEY = "multiplication-table";

// Browsers can block storage. Choices then last until the page closes.
function read(): Partial<Choices> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") ?? {};
  } catch {
    return {};
  }
}

/** `themes` are all the themes there are on this device: the ready ones, and the person's own after them. */
export function loadSettings(): Settings & { themes: Theme[] } {
  const { elastic = true, theme, own } = read();
  const themes = isTheme(own) ? [...THEMES, { ...own, id: "own" }] : THEMES;
  return { elastic, themes, theme: themes.find(({ id }) => id === theme) ?? THEMES[0] };
}

/** Saves only what someone chose, so everything else follows the defaults above, also when they change. */
export function saveSettings(choice: Partial<Choices>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...read(), ...choice }));
  } catch {}
}

export function applyTheme(theme: Theme) {
  document.documentElement.style.cssText = themeStyle(theme);
}
