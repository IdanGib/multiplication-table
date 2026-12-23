// The extension popup: the shared table, plus an opening animation of its content.
import { motion } from "../src/main";

const main = document.querySelector<HTMLElement>("main")!;
const easing = motion.elastic ? "cubic-bezier(0.16, 1, 0.3, 1)" : "linear";

function enter(element: Element, from: Keyframe, duration: number, delay = 0) {
  // `transform` only: the table's own motion uses `scale` and `translate`, so the two never clash.
  element.animate([{ opacity: 0, ...from }, { opacity: 1, transform: "none" }],
    { duration, delay, easing, fill: "backwards" });
}

if (!motion.still) {
  for (const part of ["#settings-button", ".panel"]) enter(main.querySelector(part)!, { transform: "translateY(-14px)" }, 380);
  main.querySelectorAll(".equation > *, .caption > *").forEach((part, index) => {
    enter(part, { transform: "scale(0.6)" }, 300, 120 + index * 40);
  });
  enter(main.querySelector(".board > svg")!, { transform: "scale(0.96)" }, 420, 40);
  // Cells ripple in diagonally from the × corner.
  main.querySelectorAll("#cells > *").forEach((cell, index) => {
    const row = Math.floor(index / 11), column = index % 11;
    enter(cell, { transform: "scale(0.6)" }, 260, 120 + (row + column) * 14);
  });
}

// The page starts hidden so nothing flashes before the animation takes over.
main.classList.remove("opacity-0");
