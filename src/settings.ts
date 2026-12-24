// What people choose on the settings page and paint. It stays on this device, and every page of the site uses it.
import { isTheme, THEMES, themeStyle, type Theme } from "./themes";

export interface Settings {
  /** Whether the sheet stretches and bounces. */
  elastic: boolean;
  /** All the themes on this device: the ready ones, and the person's own after them. */
  themes: Theme[];
  /** The chosen one. */
  theme: Theme;
}

/** What the device keeps: only what someone chose. */
interface Choices {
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

export function loadSettings(): Settings {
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
