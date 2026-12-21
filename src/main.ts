import "./styles.css";

type Axis = "column" | "row";
const selected: Record<Axis, number | null> = { column: null, row: null };
const hovered: Record<Axis, number | null> = { column: null, row: null };
const focused: Record<Axis, number | null> = { column: null, row: null };
const controls = document.querySelector<HTMLDivElement>("#board-controls")!;
const equationContent = document.querySelector<HTMLDivElement>("#equation-content")!;
const hint = document.querySelector<HTMLParagraphElement>("#hint")!;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const cells: { element: HTMLElement; label: HTMLSpanElement; row: number; column: number }[] = [];
const animations = new Map<HTMLElement, Animation>();
const productInteraction: { hovered: HTMLElement | null; focused: HTMLElement | null } = { hovered: null, focused: null };

function animateSelection(element: HTMLElement, active: boolean, fromScale: string, clicked: boolean, targetScale = 1.15) {
  animations.get(element)?.cancel();
  animations.delete(element);
  if (reducedMotion.matches || (!active && !clicked)) return;
  const animation = element.animate([
    { scale: fromScale, easing: "ease-out" },
    { scale: active ? String(targetScale + 0.15) : "1.08", offset: 0.28, easing: "ease-in-out" },
    { scale: active ? String(targetScale - 0.17) : "0.90", offset: 0.64, easing: "ease-out" },
    { scale: active ? String(targetScale) : "1" },
  ], {
    duration: 360,
    easing: "linear",
    delay: clicked ? 0 : 60,
    // Hold the pre-interaction size during debounce; the class supplies the final size.
    fill: "backwards",
  });
  animations.set(element, animation);
  animation.onfinish = () => animations.delete(element);
}

function paint(clickedElement?: HTMLElement) {
  const previewColumn = hovered.column ?? focused.column;
  const previewRow = hovered.row ?? focused.row;
  // A committed factor owns its axis; previews only change the header on that axis.
  const column = selected.column ?? previewColumn;
  const row = selected.row ?? previewRow;
  const hasSelection = column !== null || row !== null;
  for (const cell of cells) {
    const { element, label, row: r, column: c } = cell;
    const top = r === 0 && c > 0;
    const side = c === 0 && r > 0;
    const corner = r === 0 && c === 0;
    const active = (top && (c === column || c === previewColumn))
      || (side && (r === row || r === previewRow));
    const intersection = r > 0 && c > 0 && c === column && r === row;
    const productPreview = selected.column === null && selected.row === null
      && (element === productInteraction.hovered || element === productInteraction.focused);
    const relevant = !hasSelection || r === 0 || c === 0 || c === column || r === row;
    let color = "bg-base-100 text-base-content";
    if (top || c === column) color = "bg-primary/15 text-base-content";
    if (side || r === row) color = "bg-secondary/15 text-base-content";
    if (active) color = top ? "bg-primary text-primary-content" : "bg-secondary text-secondary-content";
    if (intersection) color = "bg-warning text-warning-content ring-2 ring-inset ring-warning-content/40";
    const enlarged = active || intersection || productPreview;
    const wasEnlarged = element.classList.contains("scale-115");
    const clicked = element === clickedElement;
    const animate = wasEnlarged !== enlarged || clicked;
    // Read before changing classes, including the current size of an interrupted bounce.
    const currentScale = animate ? getComputedStyle(element).scale : "none";
    element.className = `flex min-w-0 min-h-0 aspect-square origin-center items-center justify-center rounded-[min(2cqw,0.75rem)] motion-safe:transition-colors motion-safe:duration-200 ${color} ${enlarged ? "scale-115 z-10" : ""} cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-base-content ${corner ? "disabled:cursor-default enabled:hover:bg-base-300" : ""}`;
    label.className = `block text-[min(3cqw,1.5rem)] leading-none tabular-nums motion-safe:transition-opacity motion-safe:duration-200 ${top || side || intersection ? "font-bold" : "font-medium"} ${relevant ? "opacity-100" : "opacity-65"}`;
    // Rewritten on every paint, as in the original, so the whole board repaints the same way.
    label.textContent = String(r === 0 ? (c || "×") : c === 0 ? r : r * c);
    if (animate) animateSelection(element, enlarged, currentScale === "none" ? "1" : currentScale, clicked);
    if (top || side) {
      element.setAttribute("aria-label", `${top ? "טור" : "שורה"} ${top ? c : r}`);
      element.setAttribute("aria-pressed", String(selected[top ? "column" : "row"] === (top ? c : r)));
    } else if (r > 0 && c > 0) {
      element.setAttribute("aria-label", `טור ${c}, שורה ${r}, ${label.textContent}`);
      element.setAttribute("aria-pressed", String(selected.column === c && selected.row === r));
    } else if (corner && element instanceof HTMLButtonElement) {
      element.setAttribute("aria-label", "ניקוי הבחירה");
      element.title = "ניקוי הבחירה";
      element.disabled = selected.column === null && selected.row === null;
    }
  }
}

function updateSelection(clickedElement?: HTMLElement) {
  const { column, row } = selected;
  const product = column !== null && row !== null ? column * row : null;
  const answer = product === null
    ? "text-base-content"
    : "rounded-[0.2em] bg-warning py-[0.08em] text-warning-content ring-2 ring-inset ring-warning-content/40";
  equationContent.innerHTML = `<span class="text-primary">${column ?? "?"}</span><span class="text-base-content/65">×</span><span class="text-secondary">${row ?? "?"}</span><span class="text-base-content/65" role="img" aria-label="שווה">=</span><span class="${answer}">${product ?? "?"}</span>`;
  hint.textContent = column === null && row === null ? "בחרו מספר למעלה ומספר בצד"
    : row === null ? "עכשיו בחרו מספר בצד"
      : column === null ? "עכשיו בחרו מספר למעלה"
        : "לחצו על × כדי להתחיל מחדש";
  paint(clickedElement);
}

for (let row = 0; row <= 10; row++) {
  for (let column = 0; column <= 10; column++) {
    const isHeader = (row === 0 && column > 0) || (column === 0 && row > 0);
    const element = document.createElement("button");
    element.type = "button";
    const label = document.createElement("span");
    label.textContent = String(row === 0 ? (column || "×") : column === 0 ? row : row * column);
    element.append(label);
    cells.push({ element, label, row, column });
    if (row > 0 || column > 0) {
      const setPreview = (preview: Record<Axis, number | null>, active: boolean) => {
        if (isHeader) {
          const axis: Axis = row === 0 ? "column" : "row";
          preview[axis] = active ? (row || column) : null;
        } else {
          // Products share only the scale animation, never factor previews.
          productInteraction[preview === hovered ? "hovered" : "focused"] = active ? element : null;
        }
      };
      element.addEventListener("pointerenter", (event) => {
        if (event.pointerType !== "touch") { setPreview(hovered, true); paint(); }
      });
      element.addEventListener("pointerleave", () => { setPreview(hovered, false); paint(); });
      element.addEventListener("focus", () => {
        if (element.matches(":focus-visible")) setPreview(focused, true);
        paint();
      });
      element.addEventListener("blur", () => { setPreview(focused, false); paint(); });
    }
    if (isHeader) {
      const axis: Axis = row === 0 ? "column" : "row";
      const value = row || column;
      element.addEventListener("click", () => {
        selected[axis] = value;
        // The committed factor replaces any preview on this axis.
        hovered[axis] = focused[axis] = null;
        updateSelection(element);
      });
    } else if (row > 0 && column > 0) {
      element.addEventListener("click", () => {
        if (selected.column === column && selected.row === row) {
          clearSelection();
          return;
        }
        selected.column = column;
        selected.row = row;
        hovered.column = hovered.row = focused.column = focused.row = null;
        productInteraction.hovered = productInteraction.focused = null;
        updateSelection(element);
      });
    } else {
      element.addEventListener("click", () => clearSelection());
    }
    controls.append(element);
  }
}

function clearSelection() {
  for (const axis of ["column", "row"] as const) selected[axis] = hovered[axis] = focused[axis] = null;
  productInteraction.hovered = productInteraction.focused = null;
  updateSelection();
}

// Capture before cell handlers so the same click cannot clear and reselect factors.
// Click covers mouse, touch activation and keyboard activation without clearing on scroll.
document.addEventListener("click", event => {
  if ((selected.column === null && selected.row === null) || !(event.target instanceof Node)) return;
  const target = event.target;
  const cell = cells.find(({ element }) => element.contains(target));
  // Factor headers always select their axis, regardless of the current selection.
  if (cell && (
    (cell.row === 0 && cell.column > 0)
    || (cell.column === 0 && cell.row > 0)
  )) return;
  if (cell && (cell.column === selected.column || cell.row === selected.row)) return;
  clearSelection();
  if (cell) event.stopPropagation();
}, { capture: true });

window.addEventListener("blur", () => {
  hovered.column = hovered.row = focused.column = focused.row = null;
  productInteraction.hovered = productInteraction.focused = null;
  paint();
});
reducedMotion.addEventListener("change", () => {
  for (const animation of animations.values()) animation.cancel();
  animations.clear();
});

updateSelection();
