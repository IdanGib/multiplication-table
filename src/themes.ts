// A color theme is four colors, and every other color of the app comes from them. The ready themes are in themes.json.
// To change a color, edit it there. To add a theme, add a line, and its name in src/languages. The settings page, the web
// pages and the extension follow. A device can also keep a theme of the person's own, in the same form (settings.ts).
import ready from "./themes.json" with { type: "json" };

export interface Theme {
  /** What the browser remembers when someone chooses the theme. Changing it forgets their choice. */
  id: string;
  column: string;
  row: string;
  answer: string;
  /** The panel, the markers and all text. Text needs a contrast of at least 4.5 on the three colors before it; the build checks. */
  ground: string;
}

/** The ready themes. The first one is the default. */
export const THEMES: Theme[] = ready;

/** Whether what a device kept is a whole theme. It can be old or broken. */
export const isTheme = (kept: Partial<Theme> | undefined): kept is Theme =>
  [kept?.column, kept?.row, kept?.answer, kept?.ground].every(color => /^#[0-9a-f]{6}$/.test(String(color)));

/** The theme as an inline style for the html element. styles.css makes the other colors from these. */
export const themeStyle = ({ column, row, answer, ground }: Theme) =>
  `--color-primary: ${column}; --color-secondary: ${row}; --color-accent: ${answer}; --color-neutral: ${ground}`;
