// Every color of the app comes from this list. To change a color, edit it here. To add a theme, add a line, and its name
// in every file of src/languages. The settings page, the web pages and the extension follow. The first theme is the default.

interface Theme {
  /** What the browser remembers when someone chooses the theme. Changing it forgets their choice. */
  id: string;
  column: string;
  row: string;
  answer: string;
  /** The panel, the markers and all text. Text needs a contrast of at least 4.5 on the three colors before it; the build checks. */
  ground: string;
}

export const THEMES = [
  { id: "lagoon", column: "#45e3c8", row: "#dcc6ff", answer: "#6199ff", ground: "#1c1850" },
  { id: "sky", column: "#38c6f4", row: "#ffd83a", answer: "#3fd284", ground: "#0f2540" },
  { id: "berry", column: "#ffeacb", row: "#ff6b5e", answer: "#ffaac2", ground: "#4a0e34" },
  { id: "gold", column: "#c4e9ff", row: "#7ea9ff", answer: "#ffd23f", ground: "#1a2f9c" },
  { id: "forest", column: "#8fc7a4", row: "#ffe5b4", answer: "#f1835a", ground: "#1b352f" },
] as const satisfies Theme[];

export type ThemeId = typeof THEMES[number]["id"];

/** The theme with this id, or the default when there is none. */
export const findTheme = (id?: string) => THEMES.find(theme => theme.id === id) ?? THEMES[0];

/** The theme as an inline style for the html element. styles.css makes the other colors from these. */
export const themeStyle = ({ column, row, answer, ground }: Theme) =>
  `--color-primary: ${column}; --color-secondary: ${row}; --color-accent: ${answer}; --color-neutral: ${ground}`;
