import { relate } from "./elasticity";
import { clamp, lashesPath, lidsPath, sheetPath } from "./shapes";
import { Spring } from "./spring";
import type { Part } from "./themes";

export interface Selection { column: number | null; row: number | null; hidden: boolean }

/** Where a finger pulls the sheet's far edges to, in cells. An axis that isn't being pulled is null. `held` is true from the press on. */
export interface Pull { column: number | null; row: number | null; held: boolean }

const STEP = 0.004; // seconds; the sheet's sides bow with its speed, which changes within a frame
const LONGEST_FRAME = 0.034; // after a pause the motion slows down instead of jumping
const element = <T extends Element = SVGGraphicsElement>(id: string) => document.querySelector<T>(`#${id}`)!;

/** Sets an attribute only when its value is new. The browser would draw the element again for the same one too. */
export const set = (element: Element, name: string, value: string) => {
  if (element.getAttribute(name) !== value) element.setAttribute(name, value);
};

/** Every kind of movement, as it feels without elasticity and at half of it. `relate` makes everything between them and beyond. */
const SPRINGS = {
  edge: { firm: 70, elastic: 15.4, wobble: 1.99 }, // a side of the sheet: one soft overshoot
  bulge: { firm: 70, elastic: 17.5, wobble: 3.82 }, // the sheet's sides bowing in and out: several wobbles
  wave: { firm: 26, elastic: 15.4, wobble: 1.99 }, // the table's numbers, the ways to share or the drops of paint, leaving and coming back
  slide: { firm: 70, elastic: 16.4, wobble: 1.98 }, // a marker moving along its header, a drop on its way, or the handle of a slider
  pop: { firm: 40, elastic: 20.8, wobble: 2.37 }, // a marker or the answer appearing, or a drop getting bigger
  squash: { firm: 34, elastic: 20.7, wobble: 3.38 }, // an equation tile reacting to a new number, or the settings button to a press
  blink: { firm: 36, elastic: 20.9, wobble: 2.01 }, // the eyelids
  spin: { firm: 17, elastic: 12.4, wobble: 1.51 }, // the settings button's dots whirling into an arrow: a long sweep, then a small swing. Also paint that flows over a part
};
export const spring = (kind: keyof typeof SPRINGS) => new Spring(0, SPRINGS[kind]);

/**
 * Moves the sheet over the table, its markers, the equation tiles and the eye, and whatever else is added to them.
 * Positions are in cells from the table's inner corner. Frames run only while something is moving.
 */
export class Motion {
  /**
   * From 0, where everything goes straight to its place, to 1, where it stretches and wobbles the most.
   * The settings page sets it before anything moves.
   */
  elasticity!: number;

  private readonly sheet = { left: spring("edge"), right: spring("edge"), top: spring("edge"), bottom: spring("edge") };
  private readonly bulge = { x: spring("bulge"), y: spring("bulge") };
  private readonly column = { at: spring("slide"), size: spring("pop") };
  private readonly row = { at: spring("slide"), size: spring("pop") };
  private readonly answerSize = spring("pop");
  private readonly squash = { column: spring("squash"), row: spring("squash"), answer: spring("squash") };
  private readonly lids = spring("blink");
  private readonly lift = spring("pop"); // 1 while a finger holds the answer
  private readonly emptied = spring("wave"); // 1 when the table's squares are empty
  private readonly springs = [
    ...Object.values(this.sheet), ...Object.values(this.bulge), ...Object.values(this.column), ...Object.values(this.row),
    this.answerSize, this.lift, ...Object.values(this.squash), this.lids, this.emptied,
  ];

  private readonly parts = {
    sheet: element("sheet"),
    columnMarker: element("column-marker"),
    rowMarker: element("row-marker"),
    answerMarker: element("answer-marker"),
    answerDrop: element("answer-drop"),
    lids: element("lids"),
    lashes: element("lashes"),
    pupil: element("pupil"),
    tiles: {
      column: element<HTMLElement>("column-tile"),
      row: element<HTMLElement>("row-tile"),
      answer: element<HTMLElement>("answer-tile"),
    },
  };

  private readonly reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  private selection: Selection = { column: null, row: null, hidden: false };
  private held: Spring[] = [];
  private frame = 0;
  private lastTime = 0;
  private numbersMoved = false;
  private numbersShown = 1;
  private readonly drawings: (() => void)[] = [];

  /** `numbers` are the table's products, row by row. */
  constructor(private readonly numbers: { text: HTMLElement; column: number; row: number }[]) {
    this.reduced.addEventListener("change", this.wake);
    window.addEventListener("resize", this.wake); // the eye keeps looking at the answer
  }

  /** When the device asks for reduced motion, everything moves at once and in whole cells. */
  get still() {
    return this.reduced.matches;
  }

  /** How firmly a finger holds the sheet: 1 without elasticity, where it takes the sheet along, to 0 from half on, where the sheet chases it. */
  get hold() {
    return this.still ? 0 : Math.max(0, this.relate(1, 0));
  }

  private relate(firm: number, elastic: number) {
    return relate(this.elasticity, firm, elastic);
  }

  /** Sends everything to where `selection` puts it, or to the finger while the sheet is being pulled. */
  follow(selection: Selection, pull: Pull) {
    const { sheet, squash } = this;
    const pulledColumn = this.reach(pull.column), pulledRow = this.reach(pull.row);
    const column = pulledColumn ?? selection.column, row = pulledRow ?? selection.row;
    this.aimMarker(this.column, column, pulledColumn !== null);
    this.aimMarker(this.row, row, pulledRow !== null);
    this.answerSize.target = column && row ? 1 : 0;
    this.lift.target = pull.held ? 1 : 0;
    // With one factor the sheet covers its whole column or row.
    sheet.left.target = column && !row ? column - 1 : 0;
    this.aim(sheet.right, column ?? (row ? 10 : 0), pulledColumn !== null);
    sheet.top.target = row && !column ? row - 1 : 0;
    this.aim(sheet.bottom, row ?? (column ? 10 : 0), pulledRow !== null);
    this.held = [
      ...(pulledColumn ? [sheet.right, this.column.at] : []),
      ...(pulledRow ? [sheet.bottom, this.row.at] : []),
    ];

    const columnChanged = selection.column !== this.selection.column, rowChanged = selection.row !== this.selection.row;
    if (columnChanged) squash.column.velocity = 6;
    if (rowChanged) squash.row.velocity = 6;
    if (columnChanged || rowChanged || selection.hidden !== this.selection.hidden) squash.answer.velocity = -7;
    this.lids.target = this.emptied.target = selection.hidden ? 1 : 0;
    this.selection = selection;
    this.wake();
  }

  /** The finger lets go at this speed, in cells a second, after everything got its new place. What it held goes on from there. */
  letGo(columnSpeed: number, rowSpeed: number) {
    for (const spring of [this.sheet.right, this.column.at]) spring.letGo(columnSpeed, this.elasticity);
    for (const spring of [this.sheet.bottom, this.row.at]) spring.letGo(rowSpeed, this.elasticity);
  }

  /** Paint lands on a part, and it wobbles. */
  splash(part: Part) {
    if (part === "ground") this.lids.velocity = 14; // the eye blinks
    else this.squash[part].velocity = 7;
    if (part === "answer") this.bulge.x.velocity = this.bulge.y.velocity = 60;
    if (part === "column" || part === "row") this[part].size.velocity = 9;
    this.wake();
  }

  /** Moves something else with the same springs and frames. `draw` puts it where its springs are. */
  add(springs: Spring[], draw: () => void) {
    this.springs.push(...springs);
    this.drawings.push(draw);
  }

  /** Puts everything in its place without moving there. */
  settle() {
    for (const spring of this.springs) spring.rest();
    this.draw();
  }

  /** How far the sheet's edge follows a finger. It resists past the table's edges, and without elasticity it stops there. */
  private reach(edge: number | null) {
    if (edge === null || this.still) return null;
    const inside = clamp(edge, 1, 10);
    return inside + Math.max(-0.6, (edge - inside) * this.relate(0, 0.22));
  }

  /** Everything goes to its target by itself, also when a finger presses. From then on the finger holds it. */
  private aim(spring: Spring, target: number, held: boolean) {
    if (held && this.held.includes(spring)) spring.carry(target, this.hold);
    else spring.target = target;
  }

  private aimMarker(marker: { at: Spring; size: Spring }, factor: number | null, held: boolean) {
    marker.size.target = factor ? 1 : 0;
    if (!factor) return;
    // A marker that isn't showing yet grows in place instead of sliding in from its last spot.
    if (marker.size.position < 0.05) marker.at.position = factor - 0.5;
    this.aim(marker.at, factor - 0.5, held);
  }

  /** Starts the frames after a spring got a new target or speed. */
  readonly wake = () => {
    if (this.frame) return;
    this.lastTime = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  };

  private readonly tick = (time: number) => {
    const elapsed = clamp((time - this.lastTime) / 1000, 0, LONGEST_FRAME);
    this.lastTime = time;
    if (this.still) {
      this.bulge.x.target = this.bulge.y.target = 0;
      for (const spring of this.springs) spring.rest();
    } else {
      for (let left = elapsed; left > 0; left -= STEP) this.step(Math.min(STEP, left));
    }
    const moving = this.springs.some(spring => spring.moving);
    if (moving) this.draw();
    else this.settle();
    this.frame = moving ? requestAnimationFrame(this.tick) : 0;
  };

  private step(seconds: number) {
    const { right, bottom } = this.sheet;
    // Pulling one way pinches the other sides in, like rubber; they wobble back afterwards.
    const across = this.relate(0, 0.13), along = this.relate(0, 0.1);
    this.bulge.x.target = clamp(-(bottom.velocity * across + right.velocity * along), -4.5, 4.5);
    this.bulge.y.target = clamp(-(right.velocity * across + bottom.velocity * along), -4.5, 4.5);
    for (const spring of this.springs) spring.step(seconds, this.elasticity, this.held.includes(spring));
  }

  private draw() {
    this.drawEye(); // reads the layout, so it comes before anything is moved
    this.drawSheet();
    this.drawMarkers();
    this.drawNumberSizes();
    for (const part of ["column", "row", "answer"] as const) this.parts.tiles[part].style.scale = this.squashed(this.squash[part]);
    for (const draw of this.drawings) draw();
  }

  private drawSheet() {
    const { sheet, bulge } = this;
    const left = 10.3 + sheet.left.position * 10, top = 10.3 + sheet.top.position * 10;
    const right = Math.max(left, 9.7 + sheet.right.position * 10), bottom = Math.max(top, 9.7 + sheet.bottom.position * 10);
    const width = right - left, height = bottom - top;
    // The sides bow by less than a square, so the numbers that ride along stay readable.
    const farX = Math.min(8.5, width * 0.16), farY = Math.min(8.5, height * 0.16);
    const x = clamp(bulge.x.position * Math.min(1, height / 40), -farX, farX);
    const y = clamp(bulge.y.position * Math.min(1, width / 40), -farY, farY);
    // Sides that lie along the headers stay straight.
    set(this.parts.sheet, "d", sheetPath({ left, top, right, bottom },
      { left: sheet.left.position > 0.3 ? x : 0, top: sheet.top.position > 0.3 ? y : 0, right: x, bottom: y }));
    this.drawNumbers(x, y);
  }

  /** The numbers on the sheet ride its wobble. */
  private drawNumbers(x: number, y: number) {
    const still = Math.abs(x) < 0.04 && Math.abs(y) < 0.04;
    if (still && !this.numbersMoved) return;
    this.numbersMoved = !still;
    const { left, right, top, bottom } = this.sheet;
    for (const { text, column, row } of this.numbers) {
      const across = (column - 0.5) / Math.max(1, right.position), down = (row - 0.5) / Math.max(1, bottom.position);
      const covered = across <= 1 && down <= 1 && column - 0.5 >= left.position && row - 0.5 >= top.position;
      text.style.translate = still || !covered ? ""
        : `${x * across * Math.sin(Math.PI * down) * 0.9}cqw ${y * down * Math.sin(Math.PI * across) * 0.9}cqw`;
    }
  }

  /** While the answer is hidden, no number stays in the table. The far ones leave first, and the ones near the answer come back first. */
  private drawNumberSizes() {
    const shown = this.remaining(this.emptied);
    if (shown === this.numbersShown) return;
    this.numbersShown = shown;
    const { column, row } = this.selection;
    for (const number of this.numbers) {
      const distance = Math.hypot(number.column - (column ?? number.column), number.row - (row ?? number.row));
      const near = 1 - 2 * distance / Math.hypot(9, 9); // from 1 at the answer to -1 in the farthest corner
      number.text.style.scale = String(shown + shown * (1 - shown) * near);
    }
  }

  /** How much something small stretches along the way it moves. */
  stretch(velocity: number) {
    return Math.min(0.4, Math.abs(velocity) * this.relate(0, 0.016));
  }

  /** The scale of what reacts to a touch or a new number: just bigger without elasticity, and wider and lower with it. */
  squashed(spring: Spring) {
    const amount = clamp(spring.position, -0.3, 0.3);
    return `${1 + amount} ${1 + amount * (2 * this.hold - 1)}`;
  }

  /** How much still shows of what leaves as `spring` goes to 1. It is gone a little earlier, so the spring's swing back doesn't show specks. */
  private remaining(spring: Spring) {
    return Math.max(0, 1 - (1 + 0.03 * Math.max(1, this.relate(0, 1) ** 2)) * spring.position);
  }

  /** The size of one of the things that leave together. `lead` goes from 1 for the first on the way out, and the last on the way back, to -1. */
  sizeOf(spring: Spring, lead: number) {
    const shown = this.remaining(spring);
    return shown + Math.max(0, shown * (1 - shown)) * lead;
  }

  private drawMarkers() {
    const { column, row, answerSize, parts, sheet: { right, bottom } } = this;
    const size = (spring: Spring) => Math.max(0, spring.position);
    const along = this.stretch(column.at.velocity), down = this.stretch(row.at.velocity);
    set(parts.columnMarker, "transform", `translate(${10 + column.at.position * 10} 5) scale(${size(column.size) * (1 + along)} ${size(column.size) * (1 - along / 2)})`);
    set(parts.rowMarker, "transform", `translate(5 ${10 + row.at.position * 10}) scale(${size(row.size) * (1 - down / 2)} ${size(row.size) * (1 + down)})`);
    set(parts.answerMarker, "transform", `translate(${5 + right.position * 10} ${5 + bottom.position * 10}) scale(${size(answerSize) * (1 + 0.12 * this.lift.position * this.hold)})`);
    const angle = Math.atan2(bottom.velocity, right.velocity) * 180 / Math.PI;
    const pulled = this.stretch(Math.hypot(right.velocity, bottom.velocity));
    set(parts.answerDrop, "transform", `rotate(${angle}) scale(${1 + pulled * 0.8} ${1 - pulled * 0.4})`);
  }

  private drawEye() {
    const { parts, lids, answerSize, sheet: { right, bottom } } = this;
    // The pupil looks at where the answer's marker is about to be drawn. The layout still has it where it was.
    const table = parts.answerMarker.ownerSVGElement!.getBoundingClientRect(), eye = parts.lids.getBoundingClientRect();
    const x = table.x + (0.5 + right.position) / 11 * table.width - eye.x - eye.width / 2;
    const y = table.y + (0.5 + bottom.position) / 11 * table.height - eye.y - eye.height / 2;
    const distance = Math.hypot(x, y) || 1;
    set(parts.pupil, "transform", answerSize.target ? `translate(${x / distance * 8} ${y / distance * 1.5})` : "");
    set(parts.lids, "d", lidsPath(lids.position));
    set(parts.lashes, "d", lashesPath(lids.position));
  }
}
