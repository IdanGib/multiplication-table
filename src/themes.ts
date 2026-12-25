// A color theme is four colors, and every other color of the app comes from them. The ready themes are in themes.json.
// To change a color, edit it there. To add a theme, add a line, and its name in src/languages. The table, the web pages and
// the extension follow. A device can also keep a theme of the person's own, in the same form (settings.ts), painted with the
// colors in paints.json.
import paints from "./paints.json" with { type: "json" };
import ready from "./themes.json" with { type: "json" };

export interface Theme {
  /** What the browser remembers when someone chooses the theme. Changing it forgets their choice. */
  id: string;
  column: string;
  row: string;
  answer: string;
  /** The panel. When it is dark, the markers and all text have its color too. */
  ground: string;
}

/** What gets a color. */
export const PARTS = ["column", "row", "answer", "ground"] as const;
export type Part = typeof PARTS[number];

/** The ready themes. The first one is the default. */
export const THEMES: Theme[] = ready;

/** The colors to paint with, each in a light and a dark shade. */
export const PAINTS = paints;

/** Whether what a device kept is a whole theme. It can be old or broken. */
export const isTheme = (kept: Partial<Theme> | undefined): kept is Theme =>
  [kept?.column, kept?.row, kept?.answer, kept?.ground].every(color => /^#[0-9a-f]{6}$/.test(String(color)));

/** Whether a color looks dark. Eyes see green as the brightest, and blue as the darkest. */
function isDark(color: string) {
  const [red, green, blue] = [1, 3, 5].map(at => parseInt(color.slice(at, at + 2), 16));
  return red * 0.299 + green * 0.587 + blue * 0.114 < 128;
}

/** All the colors that change with the theme, by their names in styles.css. The build checks that they are easy to read. */
export function themeColors({ column, row, answer, ground }: Theme) {
  // What lies on a color is its opposite: white on a dark one, and dark on a light one.
  const dark = isDark(ground) ? ground : PAINTS.find(({ light }) => light === ground)?.dark ?? THEMES[0].ground;
  const on = (color: string) => isDark(color) ? "#ffffff" : dark;
  const blends = (color: string) => isDark(color) === isDark(ground);
  const colors: Record<string, string> = {
    "color-neutral": ground,
    "color-neutral-content": on(ground),
    "color-base-content": dark,
    "question-mark": blends(answer) ? on(ground) : answer,
  };
  for (const [name, color] of Object.entries({ primary: column, secondary: row, accent: answer })) {
    colors[`color-${name}`] = color;
    colors[`color-${name}-content`] = on(color);
    // Only a tile that is as light or as dark as the ground gets a line around it, and a white marker on the white table.
    if (blends(color)) colors[`${name}-tile-line`] = on(ground);
    if (isDark(color)) colors[`${name}-marker-line`] = dark;
  }
  return colors;
}

/** The theme as an inline style for the html element. */
export const themeStyle = (theme: Theme) =>
  Object.entries(themeColors(theme)).map(([name, color]) => `--${name}: ${color}`).join("; ");
