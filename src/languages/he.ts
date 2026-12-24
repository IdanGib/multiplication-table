import type { Language } from "./language.ts";

export const he: Language = {
  code: "he",
  direction: "rtl",
  locale: "he_IL",

  app: {
    name: "לוח הכפל",
    linkTitle: "לוח הכפל · Multiplication Table",
    description: "לוח כפל אינטראקטיבי",
    addToChrome: "הוספה ל-Chrome",
  },

  table: {
    board: "בחירת טור ושורה מ־1 עד 10",
    column: column => `טור ${column}`,
    row: row => `שורה ${row}`,
    square: (column, row) => `טור ${column}, שורה ${row}`,
    clear: "ניקוי הבחירה",
    start: "משכו על הלוח או בחרו שני מספרים",
    chooseRow: "עכשיו בחרו מספר בצד",
    chooseColumn: "עכשיו בחרו מספר למעלה",
    rows: (rows, inEachRow) => rows === 1 ? `שורה אחת, ${inEachRow} בשורה` : `${rows} שורות, ${inEachRow} בכל שורה`,
    equation: (column, row, answer) => `${column} כפול ${row} שווה ${answer ?? "תשובה מוסתרת"}.`,
    showAnswer: "להראות את התשובה",
    hideAnswer: "להסתיר את התשובה",
  },

  settings: {
    title: "הגדרות",
    back: "חזרה ללוח",
    elasticity: "גמישות",
    elasticityHint: "הלוח נמתח וקופץ כמו גומי",
    colors: "צבעים",
    share: "שיתוף",
    shareHint: "שלחו את לוח הכפל לחברים",
  },

  themes: {
    lagoon: "טורקיז, לילך וכחול",
    sky: "כחול, צהוב וירוק",
    berry: "שמנת, אדום וורוד",
    gold: "תכלת, כחול וזהב",
    forest: "מרווה, חול וחימר",
  },

  share: {
    message: "למה 7 כפול 8 זה 56? מושכים על הלוח ורואים.\nלוח כפל אינטראקטיבי לילדים, חינם ובלי הרשמה",
    whatsapp: "וואטסאפ",
    facebook: "פייסבוק",
    telegram: "טלגרם",
    classroom: "קלאסרום",
    email: "אימייל",
    copy: "העתקה",
    copied: "הועתק",
    copiedStatus: "ההודעה והקישור הועתקו",
    more: "עוד",
  },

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
    privacy: "מדיניות פרטיות",
    picture: "חלון התוסף: 7 × 8 = 56, ועל הלוח מסומנות 8 שורות של 7",
  },
};
