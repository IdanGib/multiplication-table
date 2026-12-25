// What people choose on the settings page and paint. It stays on this device, and every page of the site uses it.
import { isTheme, THEMES, themeStyle, type Theme } from "./themes";

export interface Settings {
  /** How much the sheet stretches and bounces, from 0 to 1. */
  elasticity: number;
  /** All the themes on this device: the ready ones, and the person's own after them. */
  themes: Theme[];
  /** The chosen one. */
  theme: Theme;
}

/** What the device keeps: only what someone chose. */
interface Choices {
  /** The elasticity. It was once a switch: devices may still keep on, which is the same as half, or off. */
  elastic: number | boolean;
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
  const { elastic = 0.5, theme, own } = read();
  const themes = isTheme(own) ? [...THEMES, { ...own, id: "own" }] : THEMES;
  return { elasticity: elastic === true ? 0.5 : Number(elastic), themes, theme: themes.find(({ id }) => id === theme) ?? THEMES[0] };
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
