// The table itself, shared by the web page and the extension popup.
import "./styles.css";
import { Motion, type Pull, type Selection } from "./motion";
import { addSettingsPage } from "./settings-page";
import { clamp } from "./shapes";
import template from "./table.html?raw";

const app = document.querySelector<HTMLElement>("#app")!;
app.insertAdjacentHTML("afterbegin", template);

const board = document.querySelector<HTMLDivElement>("#board")!;
const eye = document.querySelector<HTMLButtonElement>("#eye")!;
const hint = document.querySelector<HTMLElement>("#hint")!;
const spokenEquation = document.querySelector<HTMLElement>("#spoken-equation")!;
const texts = [...app.querySelectorAll<HTMLElement | SVGTextElement>("[data-text]")];

// Row 0 and column 0 are the headers; their corner clears the selection.
const cells = Array.from({ length: 11 * 11 }, (_, index) => {
  const row = Math.floor(index / 11), column = index % 11;
  const button = document.createElement("button");
  button.type = "button";
  if (row && column) {
    // The number is an element of its own, so it can move and shrink while its button stays in place.
    button.innerHTML = `<span class="block">${row * column}</span>`;
  } else if (row || column) {
    button.textContent = String(row || column);
    button.className = "header";
    button.ariaLabel = column ? `טור ${column}` : `שורה ${row}`;
  } else {
    button.textContent = "×";
    button.className = "header corner";
    button.ariaLabel = button.title = "ניקוי הבחירה";
  }
  // The board handles pointers itself. Clicks also come from the keyboard and from screen readers.
  button.addEventListener("click", () => pick(column, row));
  return { button, column, row };
});
document.querySelector("#cells")!.append(...cells.map(({ button }) => button));

export const motion = new Motion(cells.filter(({ column, row }) => column && row)
  .map(({ button, column, row }) => ({ text: button.firstElementChild as HTMLElement, column, row })));
let selection: Selection = { column: null, row: null, hidden: false };
let pull: Pull = { column: null, row: null };

function select(change: Partial<Selection>) {
  const { column, row, hidden } = selection;
  selection = { ...selection, ...change };
  // A pull reports many positions inside one cell; the text only changes between cells.
  if (selection.column !== column || selection.row !== row || selection.hidden !== hidden) render();
  motion.follow(selection, pull);
}

/** Picks a cell by its place in the grid: a product sets both factors, a header sets its own. */
function pick(column: number, row: number) {
  select(column || row
    ? { column: column || selection.column, row: row || selection.row }
    : { column: null, row: null });
}

function hintText({ column, row }: Selection) {
  if (column && row) return row === 1 ? `שורה אחת, ${column} בשורה` : `${row} שורות, ${column} בכל שורה`;
  if (column) return "עכשיו בחרו מספר בצד";
  if (row) return "עכשיו בחרו מספר למעלה";
  return "משכו על הלוח או בחרו שני מספרים";
}

function render() {
  const { column, row, hidden } = selection;
  const complete = column !== null && row !== null;
  const answer = complete && !hidden ? column * row : null;
  const values: Record<string, number | null> = { column, row, answer };
  for (const element of texts) element.textContent = String(values[element.dataset.text!] ?? "?");
  hint.textContent = hintText(selection);
  spokenEquation.textContent = complete ? `${column} כפול ${row} שווה ${answer ?? "תשובה מוסתרת"}.` : "";
  eye.title = eye.ariaLabel = hidden ? "להראות את התשובה" : "להסתיר את התשובה";
  app.dataset.picked = complete ? "both" : column ? "column" : row ? "row" : "none";
  app.toggleAttribute("data-hidden", hidden);

  for (const { button, column: c, row: r } of cells) {
    if (c && r) {
      const covered = complete ? c <= column && r <= row : c === column || r === row;
      button.className = covered ? "font-semibold" : column || row ? "text-base-content/70" : "";
      button.ariaLabel = `טור ${c}, שורה ${r}` + (hidden ? "" : `, ${c * r}`);
      button.ariaPressed = String(c === column && r === row);
    } else if (c || r) {
      button.ariaPressed = String(c ? c === column : r === row);
    }
  }
}

/** Where the pointer is on the board, in cells from the table's inner corner. Headers are below 0. */
function locate({ clientX, clientY }: PointerEvent) {
  const { left, top, width, height } = board.getBoundingClientRect();
  return { x: (clientX - left) / width * 11 - 1, y: (clientY - top) / height * 11 - 1 };
}

const nearest = (position: number) => clamp(Math.ceil(position), 1, 10);

/** Pixels that a finger moves before a press turns into a pull. */
const PULL_DISTANCE = 8;

board.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0) return;
  const start = locate(event);
  if (start.x < 0 && start.y < 0) return; // the corner is a plain button
  // Pulling from a header moves its own factor; pulling from inside the table moves both.
  const pullsColumn = start.x >= 0, pullsRow = start.y >= 0;
  // An elastic sheet stretches to the finger at once. A plain one goes straight to the pressed number until the finger moves.
  let pulling = motion.elastic;
  const follow = (move: PointerEvent) => {
    const { x, y } = locate(move);
    pulling ||= Math.hypot(move.clientX - event.clientX, move.clientY - event.clientY) > PULL_DISTANCE;
    if (pulling) pull = { column: pullsColumn ? x + 0.5 : null, row: pullsRow ? y + 0.5 : null };
    select({ ...(pullsColumn && { column: nearest(x) }), ...(pullsRow && { row: nearest(y) }) });
  };
  board.setPointerCapture(event.pointerId);
  board.addEventListener("pointermove", follow);
  board.addEventListener("lostpointercapture", () => {
    board.removeEventListener("pointermove", follow);
    pull = { column: null, row: null };
    motion.follow(selection, pull);
  }, { once: true });
  follow(event);
});

for (const target of [eye, document.querySelector<HTMLElement>("#answer-tile")!]) {
  target.addEventListener("click", () => select({ hidden: !selection.hidden }));
}

render();
addSettingsPage(app, motion);
