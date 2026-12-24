import type { ThemeId } from "../themes";

/** Every text of a language. The build stops when a language leaves one out. */
export interface Language {
  /** The code of the language, as browsers know it. */
  code: string;
  direction: "rtl" | "ltr";
  /** The code of the language and a country, as Facebook wants it. */
  locale: string;

  app: {
    /** Also the name under the icon on a phone's home screen, which has room for about 12 letters. */
    name: string;
    /** The title that chats show above a link to the table. */
    linkTitle: string;
    description: string;
    /** The link to the extension in the Chrome Web Store. */
    addToChrome: string;
  };

  /** The texts on the table, and what screen readers say about it. */
  table: {
    /** Names the whole table. */
    board: string;
    column(column: number): string;
    row(row: number): string;
    square(column: number, row: number): string;
    clear: string;
    /** What to do when no number is chosen. This and the next three lines stand under the equation, in a narrow place. */
    start: string;
    /** What to do when only a number at the top is chosen. */
    chooseRow: string;
    /** What to do when only a number at the side is chosen. */
    chooseColumn: string;
    /** Describes the answer: 8 rows, 7 in each row. */
    rows(rows: number, inEachRow: number): string;
    /** Says the equation. The answer is null while it is hidden. */
    equation(column: number, row: number, answer: number | null): string;
    showAnswer: string;
    hideAnswer: string;
  };

  settings: {
    title: string;
    /** Leads from the settings back to the table. */
    back: string;
    elasticity: string;
    elasticityHint: string;
    colors: string;
    share: string;
    shareHint: string;
  };

  /** Each theme by the colors of its column, row and answer. */
  themes: Record<ThemeId, string>;

  /** The ways to share. Each name stands under its icon, in a place for about 9 letters. */
  share: {
    /** Goes before the link. */
    message: string;
    whatsapp: string;
    facebook: string;
    telegram: string;
    classroom: string;
    email: string;
    copy: string;
    copied: string;
    /** What screen readers say after copying. */
    copiedStatus: string;
    /** Opens the device's own list of apps. */
    more: string;
  };

  /** extension.html, the page that shared links open. The names of buttons are those that the devices show in this language. */
  extensionPage: {
    title: string;
    description: string;
    lead: string;
    promises: string;
    /** On computers, after the button that adds the extension. */
    openInBrowser: string;
    /** The button on phones and tablets. */
    openTable: string;
    howToAdd: string;
    /** On phones and tablets. */
    addFromHere: string;
    /** On computers. */
    addFromPhone: string;
    iphone: string;
    iphoneSteps: string;
    androidSteps: string;
    extensionOnComputer: string;
    storePage: string;
    privacy: string;
    /** Describes the picture of the extension. */
    picture: string;
  };
}
