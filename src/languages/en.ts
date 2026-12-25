import type { Language } from "./he.ts";

export const en: Language = {
  code: "en",
  name: "English",
  direction: "ltr",
  locale: "en_US",

  app: {
    name: "Multiplication Table",
    linkTitle: "Multiplication Table",
    description: "An interactive multiplication table",
    addToChrome: "Add to Chrome",
  },

  table: {
    start: "Pull across the table or pick two numbers",
    chooseRow: "Now pick a number at the side",
    chooseColumn: "Now pick a number at the top",
    oneRow: "One row, %inEachRow% in it",
    rows: "%rows% rows, %inEachRow% in each row",
    board: "Pick a column and a row from 1 to 10",
    column: "Column %column%",
    row: "Row %row%",
    square: "Column %column%, row %row%",
    clear: "Clear the numbers",
    equation: "%column% times %row% equals %answer%.",
    hiddenAnswer: "a hidden answer",
    showAnswer: "Show the answer",
    hideAnswer: "Hide the answer",
  },

  settings: {
    title: "Settings",
    back: "Back to the table",
    elasticity: "Elasticity",
    elasticityHint: "The table stretches and bounces like rubber",
    colors: "Colors",
    colorsHint: "Take a color and paint the table",
    language: "Language",
    share: "Share",
    shareHint: "Send the multiplication table to friends",
  },

  themes: {
    lagoon: "Turquoise, lilac and blue",
    sky: "Blue, yellow and green",
    berry: "Cream, red and pink",
    gold: "Light blue, blue and gold",
    forest: "Sage, sand and clay",
    own: "My colors",
  },

  painting: {
    hint: "Take a color and paint the table",
    themes: "Ready themes",
    paints: "Colors",
    light: "Light %paint%",
    dark: "Dark %paint%",
    parts: "What to paint",
    column: "Paint the columns",
    row: "Paint the rows",
    answer: "Paint the answer",
    ground: "Paint the background",
  },

  paints: {
    pink: "pink",
    red: "red",
    orange: "orange",
    yellow: "yellow",
    green: "green",
    sky: "sky blue",
    blue: "blue",
    purple: "purple",
  },

  share: {
    message: "Why is 7 times 8 equal to 56? Pull across the table and see.\nAn interactive multiplication table for kids, free and with no sign-up",
    whatsapp: "WhatsApp",
    facebook: "Facebook",
    telegram: "Telegram",
    classroom: "Classroom",
    email: "Email",
    copy: "Copy",
    copied: "Copied",
    more: "More",
    copiedStatus: "The message and the link are copied",
  },

  extension: {
    name: "לוח הכפל · Multiplication Table",
    description: "An interactive multiplication table: pull across the table, or pick a column and a row, and see the answer.",
  },

  extensionPage: {
    title: "Multiplication Table · App and Chrome extension",
    description: "An interactive multiplication table: an app for phones and tablets, and a Chrome extension. Free and without ads.",
    lead: "An interactive multiplication table: an app for phones and tablets, and a Chrome extension that opens with one click from the toolbar. Pull across the table, or pick a number at the top and a number at the side, and see the answer.",
    promises: "Free · No ads · Works without internet",
    openInBrowser: "Or open the table in the browser",
    openTable: "Open the multiplication table",
    howToAdd: "How to add the app",
    addFromHere: "Add it to your home screen right from this page, with no app store.",
    addFromPhone: "Open this page on a phone or a tablet and add it to the home screen, with no app store.",
    iphone: "iPhone and iPad",
    iphoneSteps: "Tap “Share” (sometimes it is inside ⋯), then “Add to Home Screen”.",
    androidSteps: "In Chrome, tap ⋮, then “Install and create shortcut”, then “Install”.",
    extensionOnComputer: "The extension is for Chrome on a computer.",
    storePage: "See it in the store",
    privacy: "Privacy policy",
    picture: "The extension's window: 7 × 8 = 56, with 8 rows of 7 marked on the table",
  },
};
