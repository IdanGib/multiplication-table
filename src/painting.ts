// Painting the table like a coloring book: take a drop of paint and touch the part that gets its color, or pull the drop onto it.
import { fill } from "./fill";
import { addFlow, type Place } from "./flow";
import { sizeOf, spring, type Motion } from "./motion";
import { language } from "./page-language";
import template from "./painting.html?raw";
import { saveSettings, type Settings } from "./settings";
import { PAINTS, PARTS, THEMES, type Part, type Theme } from "./themes";

const { painting: texts } = language;
const paintNames: Record<string, string> = language.paints, themeNames: Record<string, string> = language.themes;

/** A theme's row and answer colors, the two that tell the themes apart best. */
const halves = ({ row, answer }: Theme) => `linear-gradient(90deg, ${row} 50%, ${answer} 50%)`;

/** A circle for a theme. A ring marks the chosen one. */
const themeOption = (id: string) => `
  <input type="radio" name="theme" value="${id}" aria-label="${themeNames[id]}" title="${themeNames[id]}" class="theme" />`;

const DROP = "M0-15C4-8 11-2 11 5A11 11 0 0 1-11 5C-11-2-4-8 0-15Z", DROP_VIEW = "-13 -18 26 36";
const GONE = -4; // the size of a drop that has fallen, until a new one pops up
const WAY = 90; // how long a drop stays over a part before the part tries its color, in milliseconds

/** The light shades, and the dark ones after them. The drop that is taken has an edge in the other shade, so it shows on every color. */
const COLORS = [
  ...PAINTS.map(({ id, light, dark }) => ({ name: fill(texts.light, { paint: paintNames[id] }), color: light, edge: dark })),
  ...PAINTS.map(({ id, light, dark }) => ({ name: fill(texts.dark, { paint: paintNames[id] }), color: dark, edge: light })),
];

const dropOption = ({ name, color, edge }: typeof COLORS[number]) => `
  <label class="drop" style="--paint: ${color}; --edge: ${edge}" title="${name}">
    <input type="radio" name="paint" class="sr-only" aria-label="${name}" />
    <svg viewBox="${DROP_VIEW}" aria-hidden="true"><path d="${DROP}" /></svg>
  </label>`;

/** Adds the paint box above `app` and shows the chosen theme. `onOpen` hears when someone starts to paint, and when they are done. */
export function addPainting(app: HTMLElement, motion: Motion, { themes, theme }: Settings, onOpen: (open: boolean) => void) {
  app.insertAdjacentHTML("beforebegin", fill(template, language));
  const box = document.querySelector<HTMLElement>("#colors")!;
  const isOpen = () => location.hash === "#colors";

  // The themes. The person's own has a circle once there is one.
  const circles = document.querySelector("#themes")!;
  circles.innerHTML = [...THEMES.map(({ id }) => id), "own"].map(themeOption).join("");
  const circleOf = (id: string) => circles.querySelector<HTMLInputElement>(`[value=${id}]`)!;
  for (const each of THEMES) circleOf(each.id).style.backgroundImage = halves(each);
  const ownCircle = circleOf("own"), ownSize = spring("pop");
  const browserBar = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]'); // not in the extension popup

  const show = addFlow(app, motion);
  let own = themes.find(({ id }) => id === "own");
  /** Shows and marks a theme. With a place, a drop has just brought its new color there. */
  const choose = (chosen: Theme, place?: Place) => {
    theme = chosen;
    if (theme.id === "own") own = theme;
    show(theme, place);
    if (browserBar) browserBar.content = theme.ground;
    if (own) ownCircle.style.backgroundImage = halves(own);
    ownCircle.disabled = !own;
    ownSize.target = own ? 1 : 0;
    circleOf(theme.id).checked = true;
  };
  choose(theme);
  circles.addEventListener("change", ({ target }) => {
    const { value } = target as HTMLInputElement;
    choose(value === "own" ? own! : THEMES.find(({ id }) => id === value)!);
    saveSettings({ theme: value });
  });

  // The drops. One is always taken.
  document.querySelector("#drops")!.innerHTML = COLORS.map(dropOption).join("");
  const drops = [...document.querySelectorAll<HTMLElement>(".drop")].map((element, index) => ({
    ...COLORS[index],
    element,
    paint: element.querySelector("svg")!,
    lead: 1 - 2 * (index % PAINTS.length) / (PAINTS.length - 1), // from 1 for the first in its row to -1 for the last
    x: spring("slide"), // how far it is from its place, in drops
    y: spring("slide"),
    size: spring("pop"),
  }));
  type Drop = typeof drops[number];
  let taken = drops[0];

  const take = (drop: Drop) => {
    taken.size.target = 0;
    taken = drop;
    taken.size.target = 1;
    taken.element.querySelector("input")!.checked = true;
    // With a mouse, the pointer over the table is the drop.
    const pointer = `<svg xmlns="http://www.w3.org/2000/svg" width="26" height="36" viewBox="${DROP_VIEW}"><path d="${DROP}" fill="${drop.color}" stroke="${drop.edge}" stroke-width="2.5"/></svg>`;
    app.style.setProperty("--pointer", `url("data:image/svg+xml,${encodeURIComponent(pointer)}") 13 30, pointer`);
    motion.wake();
  };

  /** Sends a drop to a place on the screen. It gets bigger and stays above that place, so it shows over a finger, or falls on it. */
  const send = ({ element, paint, x, y, size }: Drop, to: Place, falls = false) => {
    const { left, width, bottom } = element.getBoundingClientRect();
    x.target = (to.x - left - width / 2) / paint.clientWidth;
    y.target = (to.y - bottom) / paint.clientWidth - (falls ? 0 : 0.9);
    size.target = falls ? 0 : 2;
    motion.wake();
  };
  const sendBack = (drop: Drop) => {
    drop.x.target = drop.y.target = 0;
    drop.size.target = drop === taken ? 1 : 0;
    motion.wake();
  };

  let refill = 0, land = () => {};
  /** Lets a drop fall. Where it lands, `then` hears of it, and a new drop pops up in its place in the row. */
  const fall = (drop: Drop, to: Place, time: number, then: () => void) => {
    send(drop, to, true);
    const timer = window.setTimeout(() => land(), time);
    land = () => {
      clearTimeout(timer);
      land = () => {};
      then();
      drop.x.target = drop.y.target = 0;
      drop.size.target = GONE;
      for (const spring of [drop.x, drop.y, drop.size]) spring.rest();
      refill = window.setTimeout(sendBack, 220, drop);
    };
  };

  /** The theme with the taken color on a part. */
  const painted = (part: Part): Theme => ({ ...theme, id: "own", [part]: taken.color });
  const paint = (part: Part, place?: Place) => {
    choose(painted(part), place);
    saveSettings({ theme: "own", own });
    motion.splash(part);
  };

  const panel = app.querySelector(".panel")!, board = document.querySelector("#board")!;
  const tiles = (["column", "row", "answer"] as const).map(part => ({ part, tile: document.querySelector(`#${part}-tile`)! }));
  /** The part at a place on the screen. What is beside a header belongs to it, so a finger doesn't have to be exact. */
  const partAt = (x: number, y: number): Part | null => {
    const isIn = (element: Element) => {
      const { left, top, right, bottom } = element.getBoundingClientRect();
      return x >= left && x <= right && y >= top && y <= bottom;
    };
    if (!isIn(app)) return null;
    if (isIn(panel)) return tiles.find(({ tile }) => isIn(tile))?.part ?? "ground";
    const { left, top, width } = board.getBoundingClientRect();
    return y < top + width / 11 ? "column" : x < left + width / 11 ? "row" : "answer";
  };

  /** The drop follows the finger, and the part under it shows the color. Letting go drops it there. Beside the table it goes back. */
  const hold = (event: PointerEvent, drop: Drop) => {
    if (!event.isPrimary || event.button !== 0) return;
    land();
    stopShowing();
    clearTimeout(refill);
    if (drop !== taken) sendBack(taken);
    take(drop);
    const holder = event.currentTarget as HTMLElement;
    let part: Part | null = null, stay = 0, at: Place;
    const tryColor = () => show(part ? painted(part) : theme, at);
    const follow = ({ clientX: x, clientY: y }: PointerEvent) => {
      at = { x, y };
      send(drop, at);
      const under = partAt(x, y);
      if (under === part) return;
      part = under;
      // What the drop only passes over keeps its color.
      show(theme);
      clearTimeout(stay);
      stay = window.setTimeout(tryColor, WAY);
    };
    holder.setPointerCapture(event.pointerId);
    holder.addEventListener("pointermove", follow);
    holder.addEventListener("lostpointercapture", () => {
      holder.removeEventListener("pointermove", follow);
      clearTimeout(stay);
      const target = part;
      if (target) fall(drop, at, Math.max(110, event.timeStamp + 200 - performance.now()), () => paint(target, at)); // a short touch brings the drop all the way too
      else sendBack(drop);
    }, { once: true });
    follow(event);
    if (event.pointerType === "mouse" && holder === app) for (const spring of [drop.x, drop.y]) spring.rest(); // the pointer is the drop
  };
  for (const drop of drops) {
    drop.element.addEventListener("pointerdown", event => hold(event, drop));
    drop.element.addEventListener("change", () => take(drop)); // with the keyboard
  }
  const button = document.querySelector("#settings-button")!;
  app.addEventListener("pointerdown", event => {
    if (isOpen() && !button.contains(event.target as Element)) hold(event, taken);
  });

  // With the keyboard and with screen readers, a button for each part paints it.
  document.querySelector("#parts")!.append(...PARTS.map(part => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-primary absolute inset-x-0 top-full z-1 mx-auto mt-2 w-max outline-neutral-content not-focus-visible:sr-only";
    button.textContent = texts[part];
    button.addEventListener("click", () => paint(part));
    return button;
  }));

  /** Until someone has painted, a drop shows how: it falls on the table and colors it for a moment. */
  let steps: number[] = [];
  const showHow = () => {
    if (own || motion.still) return;
    steps = [
      window.setTimeout(() => {
        const { left, top, width } = board.getBoundingClientRect();
        const place = { x: left + width * 0.42, y: top + width * 0.5 };
        fall(taken, place, 200, () => {
          show(painted("answer"), place);
          motion.splash("answer");
        });
      }, 900),
      window.setTimeout(stopShowing, 2100),
    ];
  };
  const stopShowing = () => {
    if (!steps.length) return;
    steps.forEach(clearTimeout);
    steps = [];
    show(theme);
  };

  const closed = spring("wave"); // 1 while the box is closed, with the drops inside
  closed.target = 1;
  motion.add([ownSize, closed, ...drops.flatMap(({ x, y, size }) => [x, y, size])], () => {
    ownCircle.style.setProperty("--size", String(Math.max(0, ownSize.position)));
    for (const { element, paint, lead, x, y, size } of drops) {
      const stretch = motion.stretch(Math.hypot(x.velocity, y.velocity)), angle = Math.atan2(y.velocity, x.velocity);
      paint.style.translate = `${x.position * 100}% ${y.position * 100 * 26 / 36}%`;
      paint.style.transform = `scale(${sizeOf(closed, lead) * Math.max(0, 1 + 0.25 * size.position)}) rotate(${angle}rad) scale(${1 + stretch}, ${1 - stretch / 2}) rotate(${-angle}rad)`;
      element.style.zIndex = Math.hypot(x.position, y.position) > 0.05 ? "2" : ""; // on its way it is over the others
    }
  });
  take(taken);

  const update = () => {
    land();
    stopShowing();
    app.toggleAttribute("data-painting", isOpen());
    box.inert = !isOpen();
    closed.target = isOpen() ? 0 : 1;
    onOpen(isOpen());
    if (isOpen()) showHow();
  };
  window.addEventListener("hashchange", update);
  update();
}
