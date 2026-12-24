// Makes the table on the website work without internet, and replaces it when the site has a newer version.
// The copy on the device is kept by offline-worker.ts.
const version = document.querySelector<HTMLMetaElement>('meta[name="version"]')!.content;

let inUse = false; // since the table was opened, or came back to the screen
let outdated = false;

/** Opens the newer version, but never while someone uses the table. */
function replaceIfFree() {
  if (outdated && (document.hidden || !inUse)) location.reload();
}

async function askForUpdate() {
  const { active } = await navigator.serviceWorker.ready;
  active!.postMessage("update");
}

function start() {
  // The worker stands beside the folder of this script, whatever page runs it.
  navigator.serviceWorker.register(new URL(/* @vite-ignore */ "../sw.js", import.meta.url)).catch(() => {}); // a browser can refuse, and the table then needs internet
  navigator.serviceWorker.addEventListener("message", ({ data }) => {
    outdated = data !== version;
    replaceIfFree();
  });
  for (const use of ["pointerdown", "keydown"]) addEventListener(use, () => inUse = true, { capture: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return replaceIfFree();
    // Phones bring a table back to the screen without opening it again.
    inUse = false;
    askForUpdate();
  });
  askForUpdate();
  // Asks the phone not to clear the home screen app's files when space runs low.
  if (matchMedia("(display-mode: standalone)").matches) navigator.storage?.persist();
}

if (import.meta.env.PROD && "serviceWorker" in navigator) start();
