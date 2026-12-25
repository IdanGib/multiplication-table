// The table itself, shared by the web page and the extension popup.
import "./styles.css";
import { fill } from "./fill";
import { Grip } from "./grip";
import { Motion, type Pull, type Selection } from "./motion";
import { language } from "./page-language";
import { addPainting } from "./painting";
import { loadSettings } from "./settings";
import { addSettingsPage } from "./settings-page";
import { clamp } from "./shapes";
import template from "./table.html?raw";

const app = document.querySelector<HTMLElement>("#app")!;
app.insertAdjacentHTML("afterbegin", fill(template, language));
const { table } = language;

const board = document.querySelector<HTMLDivElement>("#board")!;
const eye = document.querySelector<HTMLButtonElement>("#eye")!;

/** The text of an empty element. Changing it is much cheaper than replacing it, which makes the browser check every `:has()` in the styles again. */
const textOf = (element: Element) => element.appendChild(new Text());
const hint = textOf(document.querySelector("#hint")!);
const spokenEquation = textOf(document.querySelector("#spoken-equation")!);
const values = [...app.querySelectorAll<HTMLElement | SVGElement>("[data-text]")].map(element => ({ name: element.dataset.text!, text: textOf(element) }));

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
    button.className = `header ${column ? "text-primary-content" : "text-secondary-content"}`;
    button.ariaLabel = fill(column ? table.column : table.row, { column, row });
  } else {
    button.textContent = "×";
    button.className = "header corner";
    button.ariaLabel = button.title = table.clear;
  }
  // The board handles pointers itself. Clicks also come from the keyboard and from screen readers.
  button.addEventListener("click", () => pick(column, row));
  return { button, column, row };
});
document.querySelector("#cells")!.append(...cells.map(({ button }) => button));

export const motion = new Motion(cells.filter(({ column, row }) => column && row)
  .map(({ button, column, row }) => ({ text: button.firstElementChild as HTMLElement, column, row })));
let selection: Selection = { column: null, row: null, hidden: false };
const NO_PULL: Pull = { column: null, row: null, held: false };
let pull = NO_PULL;
let painting = false;

function select(change: Partial<Selection>) {
  const { column, row, hidden } = selection;
  selection = { ...selection, ...change };
  // A pull reports many positions inside one cell; the text only changes between cells.
  if (selection.column !== column || selection.row !== row || selection.hidden !== hidden) render();
  if (selection.hidden !== hidden) nameSquares();
  motion.follow(selection, pull);
}

/** Picks a cell by its place in the grid: a product sets both factors, a header sets its own. */
function pick(column: number, row: number) {
  select(column || row
    ? { column: column || selection.column, row: row || selection.row }
    : { column: null, row: null });
}

function hintText({ column, row }: Selection) {
  if (painting) return language.painting.hint;
  if (column && row) return fill(row === 1 ? table.oneRow : table.rows, { rows: row, inEachRow: column });
  if (column) return table.chooseRow;
  if (row) return table.chooseColumn;
  return table.start;
}

function render() {
  const { column, row, hidden } = selection;
  const complete = column !== null && row !== null;
  const answer = complete && !hidden ? column * row : null;
  const numbers: Record<string, number | null> = { column, row, answer };
  for (const { name, text } of values) text.data = String(numbers[name] ?? "?");
  hint.data = hintText(selection);
  spokenEquation.data = complete ? fill(table.equation, { column, row, answer: answer ?? table.hiddenAnswer }) : "";
  eye.title = eye.ariaLabel = hidden ? table.showAnswer : table.hideAnswer;
  app.dataset.picked = complete ? "both" : column ? "column" : row ? "row" : "none";
  app.toggleAttribute("data-hidden", hidden);

  for (const { button, column: c, row: r } of cells) {
    if (c && r) {
      const covered = complete ? c <= column && r <= row : c === column || r === row;
      button.className = covered ? "font-semibold text-(--on-sheet)" : column || row ? "text-base-content/70" : "";
      button.ariaPressed = String(c === column && r === row);
    } else if (c || r) {
      button.ariaPressed = String(c ? c === column : r === row);
    }
  }
}

/** Names the squares for screen readers. A name tells the square's number, unless the answer is hidden. */
function nameSquares() {
  for (const { button, column, row } of cells) {
    if (column && row) button.ariaLabel = fill(table.square, { column, row }) + (selection.hidden ? "" : `, ${column * row}`);
  }
}

/**
 * Where the pointer is on the board, in cells from the table's inner corner. Headers are below 0.
 * A pull from beyond the field around the board counts as being at its edge, so what it holds stays in view.
 */
function locate({ clientX, clientY }: PointerEvent) {
  const { left, top, width, height } = board.getBoundingClientRect(), field = board.parentElement!.getBoundingClientRect();
  const x = clamp(clientX, field.left, field.right), y = clamp(clientY, field.top, field.bottom);
  return { x: (x - left) / width * 11 - 1, y: (y - top) / height * 11 - 1 };
}

board.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0) return;
  const start = locate(event);
  if (start.x < 0 && start.y < 0) return; // the corner is a plain button
  // Pulling from a header moves its own factor; pulling from inside the table moves both.
  const { hold } = motion, cellSize = board.clientWidth / 11;
  const column = start.x >= 0 ? new Grip(start.x, cellSize, hold) : null;
  const row = start.y >= 0 ? new Grip(start.y, cellSize, hold) : null;
  const follow = (move: PointerEvent) => {
    const { x, y } = locate(move);
    column?.move(x, move.timeStamp);
    row?.move(y, move.timeStamp);
    pull = { column: column?.edge ?? null, row: row?.edge ?? null, held: true };
    select({ ...(column && { column: column.square }), ...(row && { row: row.square }) });
  };
  board.setPointerCapture(event.pointerId);
  board.addEventListener("pointermove", follow);
  board.addEventListener("lostpointercapture", ({ timeStamp }) => {
    board.removeEventListener("pointermove", follow);
    pull = NO_PULL;
    const across = column?.letGo(timeStamp), down = row?.letGo(timeStamp);
    select({ ...(across && { column: across.square }), ...(down && { row: down.square }) });
    motion.letGo(across?.speed ?? 0, down?.speed ?? 0);
  }, { once: true });
  follow(event);
});

for (const target of [eye, document.querySelector<HTMLElement>("#answer-tile")!]) {
  target.addEventListener("click", () => select({ hidden: !selection.hidden }));
}

/** While someone paints, a touch on the table paints it, and a whole equation shows every color. */
function paint(open: boolean) {
  painting = open;
  for (const part of app.children) (part as HTMLElement).inert = open && part.id !== "settings-button";
  if (open) select({ hidden: false, ...(!(selection.column && selection.row) && { column: 7, row: 8 }) });
  render();
}

nameSquares();
const settings = loadSettings();
addSettingsPage(app, motion, settings);
addPainting(app, motion, settings, paint);
motion.settle(); // the page starts as it is, without moving there
