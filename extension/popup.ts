// The extension popup: the shared table, plus an opening animation of its content.
import "../src/main";

const main = document.querySelector<HTMLElement>("main")!;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = "cubic-bezier(0.16, 1, 0.3, 1)";

function enter(element: Element, from: Keyframe, duration: number, delay = 0) {
  // `transform` only: the table's own hover/selection bounce animates `scale`, so the two never clash.
  element.animate([{ opacity: 0, ...from }, { opacity: 1, transform: "none" }],
    { duration, delay, easing: ease, fill: "backwards" });
}

if (!reducedMotion) {
  enter(main.querySelector("h1")!, { transform: "translateY(-6px)" }, 320);
  enter(main.querySelector("section")!, { transform: "translateY(14px) scale(0.98)" }, 420, 40);
  // Cells ripple in diagonally from the × corner.
  document.querySelectorAll("#board-controls > *").forEach((cell, index) => {
    const row = Math.floor(index / 11), column = index % 11;
    enter(cell, { transform: "scale(0.6)" }, 260, 120 + (row + column) * 14);
  });
  enter(document.querySelector("#equation-content")!.parentElement!, { transform: "translateY(6px)" }, 300, 360);
  enter(document.querySelector("#hint")!, { transform: "translateY(4px)" }, 300, 420);
}

// The page starts hidden so nothing flashes before the animation takes over.
main.classList.remove("opacity-0");
