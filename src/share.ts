// The share button on the settings page, and the ways to share that pop out of it.
import clipboardCheck from "bootstrap-icons/icons/clipboard-check-fill.svg?raw";
import clipboard from "bootstrap-icons/icons/clipboard-fill.svg?raw";
import envelope from "bootstrap-icons/icons/envelope-fill.svg?raw";
import facebook from "bootstrap-icons/icons/facebook.svg?raw";
import share from "bootstrap-icons/icons/share-fill.svg?raw";
import telegram from "bootstrap-icons/icons/telegram.svg?raw";
import threads from "bootstrap-icons/icons/threads.svg?raw";
import dots from "bootstrap-icons/icons/three-dots.svg?raw";
import x from "bootstrap-icons/icons/twitter-x.svg?raw";
import whatsapp from "bootstrap-icons/icons/whatsapp.svg?raw";
import classroom from "./google-classroom.svg?raw";
import type { Motion } from "./motion";

const LINK = "https://idangib.github.io/multiplication-table/extension"; // with a slash at the end there is no such page
const TITLE = "לוח הכפל";
const MESSAGE = "למה 7 כפול 8 זה 56? מושכים על הלוח ורואים.\nלוח כפל אינטראקטיבי לילדים, חינם ובלי הרשמה";
const MESSAGE_AND_LINK = `${MESSAGE}\n${LINK}`;

const link = encodeURIComponent(LINK), message = encodeURIComponent(MESSAGE), both = encodeURIComponent(MESSAGE_AND_LINK);

interface Look {
  name: string;
  icon: string;
  /** The brand's own color, whatever the theme. What has no brand is in the theme's colors. */
  brand?: string;
  /** Whether the icon is the brand's whole circle, with the sign cut out of it. */
  circle?: boolean;
}

interface Page extends Look {
  address: string;
  /** Whether the page is only for computers. On phones, the Facebook app takes over every facebook.com address and shows its
      feed for this one, and Google shares to Classroom through the phone's own list of apps. */
  computerOnly?: boolean;
}

/** Each opens with the message ready to send, except Facebook and Classroom, which take only the link. Brands with close colors aren't side by side. */
const PAGES: Page[] = [
  { name: "וואטסאפ", icon: whatsapp, brand: "#25d366", address: `https://wa.me/?text=${both}` },
  { name: "פייסבוק", icon: facebook, brand: "#0866ff", circle: true, address: `https://www.facebook.com/sharer/sharer.php?u=${link}`, computerOnly: true },
  { name: "X", icon: x, brand: "#000000", address: `https://x.com/intent/tweet?text=${message}&url=${link}` },
  { name: "טלגרם", icon: telegram, brand: "#26a5e4", circle: true, address: `https://t.me/share/url?url=${link}&text=${message}` },
  { name: "Threads", icon: threads, brand: "#000000", address: `https://www.threads.com/intent/post?text=${message}&url=${link}` },
  { name: "קלאסרום", icon: classroom, brand: "#25a667", address: `https://classroom.google.com/share?url=${link}`, computerOnly: true },
  { name: "אימייל", icon: envelope, address: `mailto:?subject=${encodeURIComponent(TITLE)}&body=${both.replaceAll("%0A", "%0D%0A")}` },
];

/** A round icon over its name. A brand's sign is white on its color. */
function face({ name, icon, brand, circle }: Look) {
  const [colors, style] = !brand ? ["bg-accent text-accent-content [&>svg]:size-5", ""]
    : circle ? ["bg-neutral-content [&>svg]:size-full", `color: ${brand}`]
    : ["text-neutral-content [&>svg]:size-6", `background-color: ${brand}`];
  return `<span class="grid size-12 place-items-center rounded-full ${colors}" style="${style}">${icon}</span>${name}`;
}

/** One of the ways to share: a link to a page, or a button. */
function choice<Tag extends "a" | "button">(tag: Tag, look: Look) {
  const element = document.createElement(tag);
  element.className = "grid cursor-pointer justify-items-center gap-1 rounded-field text-small outline-offset-2 outline-neutral focus-visible:outline-3";
  element.innerHTML = face(look);
  return element;
}

function pageChoice(look: Page) {
  const page = choice("a", look);
  page.href = look.address;
  page.target = "_blank";
  page.rel = "noreferrer";
  return page;
}

/** Copies the message with the link, and says so for a moment. */
function copyChoice(status: HTMLElement) {
  const ready = { name: "העתקה", icon: clipboard }, copied = { name: "הועתק", icon: clipboardCheck };
  const copy = choice("button", ready);
  copy.type = "button";
  copy.addEventListener("click", async () => {
    await navigator.clipboard.writeText(MESSAGE_AND_LINK);
    copy.innerHTML = face(copied);
    status.textContent = "ההודעה והקישור הועתקו";
    setTimeout(() => {
      copy.innerHTML = face(ready);
      status.textContent = "";
    }, 2000);
  });
  return copy;
}

/** Opens the device's own list of apps. */
function sheetChoice(look: Look, shared: ShareData) {
  const sheet = choice("button", look);
  sheet.type = "button";
  sheet.addEventListener("click", () => {
    navigator.share(shared).catch(() => {}); // closing the list without sharing is fine
  });
  return sheet;
}

// Some browsers have no such list. The extension's popup leaves it out, because a popup closes as soon as it loses the focus.
const hasShareSheet = "share" in navigator && location.protocol !== "chrome-extension:";
const isPhone = !matchMedia("(pointer: fine)").matches; // or a tablet

export function addShareButton(motion: Motion) {
  const button = document.querySelector<HTMLButtonElement>("#share-button")!;
  const choices = document.querySelector<HTMLElement>("#share-choices")!;
  document.querySelector("#share-icon")!.innerHTML = share;
  choices.append(
    ...PAGES.map(page => page.computerOnly && isPhone && hasShareSheet ? sheetChoice(page, { url: LINK }) : pageChoice(page)),
    copyChoice(document.querySelector<HTMLElement>("#share-status")!),
    ...(hasShareSheet ? [sheetChoice({ name: "עוד", icon: dots }, { title: TITLE, text: MESSAGE, url: LINK })] : []),
  );

  const show = (shown: boolean) => {
    button.ariaExpanded = String(shown);
    choices.inert = !shown;
    motion.popOut([...choices.children] as HTMLElement[], shown);
  };
  show(false);
  button.addEventListener("click", () => {
    show(choices.inert);
    if (!choices.inert) choices.scrollIntoView({ block: "nearest", behavior: motion.still ? "auto" : "smooth" });
  });
}
