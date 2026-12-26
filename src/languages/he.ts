// Every text in Hebrew. The files of the other languages have the same texts.
// HTML shows a text by its name, such as %settings.title%. Numbers go in place of the names inside the texts, such as %row%.
export const he = {
  code: "he",
  name: "עברית",
  direction: "rtl",
  locale: "he_IL",

  app: {
    name: "לוח הכפל", // also the extension's, and under the icon on a phone's home screen, which has room for about 12 letters
    linkTitle: "לוח הכפל · Multiplication Table", // above a link to the table in a chat
    description: "לוח כפל אינטראקטיבי",
    addToChrome: "הוספת התוסף ל-Chrome", // Google asks that it says that this is an extension
    about: "פרטיות, נגישות ויצירת קשר", // the link to privacy.html
  },

  table: {
    // One of these stands under the equation, in a narrow place.
    start: "משכו על הלוח או בחרו שני מספרים",
    chooseRow: "עכשיו בחרו מספר בצד",
    chooseColumn: "עכשיו בחרו מספר למעלה",
    oneRow: "שורה אחת, %inEachRow% בשורה",
    rows: "%rows% שורות, %inEachRow% בכל שורה",
    // Screen readers say the rest.
    board: "בחירת טור ושורה מ־1 עד 10",
    column: "טור %column%",
    row: "שורה %row%",
    square: "טור %column%, שורה %row%",
    clear: "ניקוי הבחירה",
    equation: "%column% כפול %row% שווה %answer%.",
    hiddenAnswer: "תשובה מוסתרת", // in place of the answer
    showAnswer: "להראות את התשובה",
    hideAnswer: "להסתיר את התשובה",
  },

  settings: {
    title: "הגדרות",
    back: "חזרה ללוח",
    elasticity: "גמישות",
    elasticityHint: "הלוח נמתח וקופץ כמו גומי",
    colors: "צבעים",
    colorsHint: "קחו צבע וצבעו את הלוח",
    language: "שפה",
    share: "שיתוף",
    shareHint: "שלחו את לוח הכפל לחברים",
  },

  // Each theme by the colors of its column, row and answer.
  themes: {
    lagoon: "טורקיז, לילך וכחול",
    sky: "כחול, צהוב וירוק",
    berry: "שמנת, אדום וורוד",
    gold: "תכלת, כחול וזהב",
    forest: "מרווה, חול וחימר",
    own: "הצבעים שלי", // the theme that the person painted
  },

  // Painting the table. The hint stands under the equation, and screen readers say the rest.
  painting: {
    hint: "קחו צבע וצבעו את הלוח",
    themes: "ערכות מוכנות",
    paints: "צבעים",
    light: "%paint% בהיר",
    dark: "%paint% כהה",
    parts: "מה לצבוע",
    column: "לצבוע את הטורים",
    row: "לצבוע את השורות",
    answer: "לצבוע את התשובה",
    ground: "לצבוע את הרקע",
  },

  paints: {
    pink: "ורוד",
    red: "אדום",
    orange: "כתום",
    yellow: "צהוב",
    green: "ירוק",
    sky: "תכלת",
    blue: "כחול",
    purple: "סגול",
  },

  share: {
    message: "למה 7 כפול 8 זה 56? מושכים על הלוח ורואים.\nלוח כפל אינטראקטיבי לילדים, חינם ובלי הרשמה",
    // Each name stands under its icon, in a place for about 9 letters.
    whatsapp: "וואטסאפ",
    facebook: "פייסבוק",
    telegram: "טלגרם",
    classroom: "קלאסרום",
    email: "אימייל",
    copy: "העתקה",
    copied: "הועתק",
    more: "עוד",
    copiedStatus: "ההודעה והקישור הועתקו", // screen readers say it
  },

  // Under the app's name in Chrome's list of extensions and in its store.
  extension: {
    description: "לוח כפל אינטראקטיבי: מושכים על הלוח, או בוחרים טור ושורה, ורואים את התוצאה.",
  },

  // extension.html, the page that shared links open. Names of buttons are as the devices show them.
  extensionPage: {
    title: "לוח הכפל · אפליקציה ותוסף ל-Chrome",
    description: "לוח כפל אינטראקטיבי: אפליקציה לטלפון ולטאבלט, ותוסף ל-Chrome. חינם ובלי פרסומות.",
    lead: "לוח כפל אינטראקטיבי: אפליקציה לטלפון ולטאבלט, ותוסף ל-Chrome שנפתח בלחיצה אחת מסרגל הכלים. מושכים על הלוח, או בוחרים מספר למעלה ומספר בצד, ורואים את התשובה.",
    promises: "חינם · בלי פרסומות · עובד גם בלי אינטרנט",
    openInBrowser: "או לפתוח את הלוח בדפדפן",
    openTable: "לפתוח את לוח הכפל",
    howToAdd: "איך מוסיפים את האפליקציה",
    addFromHere: "מוסיפים אותה למסך הבית ישר מהדף הזה, בלי חנות אפליקציות.",
    addFromPhone: "פותחים את הדף הזה בטלפון או בטאבלט ומוסיפים אותה למסך הבית, בלי חנות אפליקציות.",
    iphone: "iPhone ו-iPad",
    iphoneSteps: "לוחצים על ״שיתוף״ (לפעמים הוא בתוך ⋯) ואז על ״הוספה למסך הבית״.",
    androidSteps: "ב-Chrome לוחצים על ⋮ ואז על ״התקנה ויצירת קיצור דרך״ ועל ״התקנה״.",
    extensionOnComputer: "את התוסף מתקינים ב-Chrome במחשב.",
    storePage: "לדף התוסף בחנות",
    picture: "חלון התוסף: 7 × 8 = 56, ועל הלוח מסומנות 8 שורות של 7",
  },
};

export type Language = typeof he;
