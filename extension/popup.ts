// The extension popup: the shared table, a window that grows out of the toolbar icon, then the content.
import "../src/main";

const body = document.body;
const main = document.querySelector<HTMLElement>("main")!;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = "cubic-bezier(0.16, 1, 0.3, 1)";
const GROW_MS = 300;
const growEase = "cubic-bezier(0.33, 1, 0.68, 1)"; // gentler start than `ease`, so the growth stays visible

// Chrome sizes the popup window to the page, so the page starts at 64 px (size-16) and
// settles at the table's full size. main keeps its 400 px layout throughout; only the body clips it.
// The root needs overflow-hidden too: otherwise CSS hands the body's overflow to the window,
// the body stops clipping, and Chrome measures (and opens) the page at full size.
function settle() {
  document.documentElement.classList.remove("overflow-hidden");
  body.classList.remove("size-16", "overflow-hidden");
  body.classList.add("w-[400px]");
  main.classList.remove("opacity-0");
}

function enter(element: Element, from: Keyframe, duration: number, delay = 0) {
  // `transform` only: the table's own hover/selection bounce animates `scale`, so the two never clash.
  element.animate([{ opacity: 0, ...from }, { opacity: 1, transform: "none" }],
    { duration, delay, easing: ease, fill: "backwards" });
}

function open() {
  const width = main.offsetWidth;
  const height = main.offsetHeight;
  // Grow the window: Chrome follows the page size frame by frame.
  const grow = body.animate(
    [{ width: "64px", height: "64px" }, { width: `${width}px`, height: `${height}px` }],
    { duration: GROW_MS, easing: growEase, fill: "forwards" });
  grow.finished.then(() => { settle(); grow.cancel(); });

  // The content follows, starting as the window opens up.
  const start = GROW_MS * 0.45;
  main.classList.remove("opacity-0");
  enter(main.querySelector("h1")!, { transform: "translateY(-6px)" }, 320, start);
  enter(main.querySelector("section")!, { transform: "translateY(14px) scale(0.98)" }, 420, start + 40);
  // Cells ripple in diagonally from the × corner.
  document.querySelectorAll("#board-controls > *").forEach((cell, index) => {
    const row = Math.floor(index / 11), column = index % 11;
    enter(cell, { transform: "scale(0.6)" }, 260, start + 120 + (row + column) * 14);
  });
  enter(document.querySelector("#equation-content")!.parentElement!, { transform: "translateY(6px)" }, 300, start + 360);
}

if (reducedMotion) {
  settle();
} else {
  // Start once the popup is on screen (Chrome shows it when the page has loaded).
  const go = () => requestAnimationFrame(open);
  if (document.readyState === "complete") go();
  else window.addEventListener("load", go, { once: true });
}
