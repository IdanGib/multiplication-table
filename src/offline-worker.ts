/// <reference lib="webworker" />
// Keeps a copy of the table on the device, so it opens without internet. The browser runs this file, published as
// sw.js, between the table and the site. The site comes first: every opening asks it for a newer version.
// The other pages always come from the internet.
declare const self: ServiceWorkerGlobalScope;

/** How long an opening waits for the site before it shows the saved copy, in milliseconds. */
const PATIENCE = 2000;
/** The address of the table. */
const { scope } = self.registration;
/** Each version is saved in a cache of its own. Other sites at the same origin have caches too. */
const CACHES = "multiplication-table ";

/** offline.json, which the build writes: the version of the table's page, and the files that the page needs. */
interface List {
  version: string;
  files: string[];
}

/** Asks the site itself, not the browser's saved files, and gives up on a connection that is stuck. */
const fromSite = (file: string) => new Request(file, { cache: "no-cache", signal: AbortSignal.timeout(30_000) });

const savedVersions = async () => (await caches.keys()).filter(name => name.startsWith(CACHES));

/** The page of a version. It is saved last, so a version that has it is complete. */
const pageOf = (cacheName: string) => caches.match(scope, { cacheName });

/** Saves the site's version, unless it is saved already, and returns its name. Fails without internet. */
async function update() {
  const response = await fetch(fromSite("offline.json"));
  if (response.status === 404) await removeAll();
  if (!response.ok) throw new Error(`offline.json: ${response.status}`);
  const { version, files }: List = await response.json();
  const name = CACHES + version;

  if (await pageOf(name)) {
    // Older versions go only now: a page that opened from one just before the update still needed its files.
    for (const other of await savedVersions()) if (other !== name) await caches.delete(other);
    return version;
  }
  const page = await fetch(fromSite(scope));
  if (!(await page.clone().text()).includes(version)) throw new Error("The site is changing versions");
  const cache = await caches.open(name);
  await cache.addAll(files.map(fromSite));
  await cache.put(scope, page);
  return version;
}

/** The site no longer has a list, so it no longer works offline. This is how the feature is turned off. */
async function removeAll() {
  for (const name of await savedVersions()) await caches.delete(name);
  await self.registration.unregister();
}

/** The update that is running, which everyone who asks meanwhile shares. */
let running: Promise<string> | undefined;
const updateOnce = () => running ??= update().finally(() => running = undefined);

/** The newest saved page, once the site had its chance to bring a newer one. */
async function openTable(updated: Promise<unknown>) {
  await Promise.race([updated, new Promise(resolve => setTimeout(resolve, PATIENCE))]);
  for (const name of (await savedVersions()).reverse()) {
    const page = await pageOf(name);
    if (page) return page;
  }
}

/** Answers with a saved file. When there is none, or it can't be read, the site answers. */
function answer(event: FetchEvent, saved: Promise<Response | undefined>) {
  event.respondWith(saved.catch(() => undefined).then(response => response ?? fetch(event.request, { cache: "no-cache" })));
}

self.addEventListener("install", event => {
  event.waitUntil(updateOnce());
  self.skipWaiting();
});

self.addEventListener("fetch", event => {
  const { mode, url } = event.request;
  const [address] = url.split(/[?#]/);
  if (mode === "navigate" && address === scope) {
    const updated = updateOnce().catch(() => {}); // without internet the saved copy opens at once
    event.waitUntil(updated);
    answer(event, openTable(updated));
  } else if (address.startsWith(`${scope}assets/`)) {
    // The names of these files change with their content, so a saved one is never out of date.
    answer(event, caches.match(event.request));
  }
});

// An open table asks whether it is still the newest version.
self.addEventListener("message", event => {
  event.waitUntil(updateOnce().then(version => event.source!.postMessage(version), () => {}));
});
