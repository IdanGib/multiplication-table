import { clamp, headPath, lashesPath, lidsPath, shaftPath, sheetPath } from "./shapes";
import { Spring } from "./spring";
import type { Part } from "./themes";

export interface Selection { column: number | null; row: number | null; hidden: boolean }

/** Where a finger pulls the sheet's far edges to, in cells. An axis that isn't being pulled is null. `held` is true from the press on. */
export interface Pull { column: number | null; row: number | null; held: boolean }

const STEP = 0.004; // seconds; small enough to keep the stiffest spring stable
const LONGEST_FRAME = 0.034; // after a pause the motion slows down instead of jumping
const element = <T extends Element = SVGGraphicsElement>(id: string) => document.querySelector<T>(`#${id}`)!;

/** Sets an attribute only when its value is new. The browser would draw the element again for the same one too. */
const set = (element: Element, name: string, value: string) => {
  if (element.getAttribute(name) !== value) element.setAttribute(name, value);
};

/** Every kind of movement. Less damping wobbles for longer. `pace` is the speed without elasticity. */
const SPRINGS = {
  edge: { stiffness: 230, damping: 15, pace: 70 }, // a side of the sheet: one soft overshoot
  bulge: { stiffness: 300, damping: 9, pace: 70 }, // the sheet's sides bowing in and out: several wobbles
  wave: { stiffness: 230, damping: 15, pace: 26 }, // the table's numbers, the ways to share or the drops of paint, leaving and coming back
  slide: { stiffness: 260, damping: 16, pace: 70 }, // a marker moving along its header, or a drop on its way
  pop: { stiffness: 420, damping: 17, pace: 40 }, // a marker or the answer appearing, or a drop getting bigger
  squash: { stiffness: 420, damping: 12, pace: 34 }, // an equation tile reacting to a new number, or the settings button to a press
  blink: { stiffness: 420, damping: 20, pace: 36 }, // the eyelids
  spin: { stiffness: 150, damping: 16, pace: 17 }, // the settings button's dots whirling into an arrow: a long sweep, then a small swing. Also paint that flows over a part
};
export const spring = (kind: keyof typeof SPRINGS) => {
  const { stiffness, damping, pace } = SPRINGS[kind];
  return new Spring(0, stiffness, damping, pace);
};

/** How much still shows of what leaves as `spring` goes to 1. It is gone a little earlier, so the spring's swing back doesn't show specks. */
const remaining = (spring: Spring) => Math.max(0, 1 - 1.03 * spring.position);

/** The size of one of the things that leave together. `lead` goes from 1 for the first on the way out, and the last on the way back, to -1. */
export function sizeOf(spring: Spring, lead: number) {
  const shown = remaining(spring);
  return shown + Math.max(0, shown * (1 - shown)) * lead;
}

/**
 * Everything that moves: the sheet over the table, its markers, the equation tiles, the eye and the settings button.
 * Positions are in cells from the table's inner corner. Frames run only while something is moving.
 */
export class Motion {
  /**
   * Without elasticity everything glides to its place and lands softly: nothing bounces, bulges or stretches.
   * The settings page sets it before anything moves.
   */
  elastic!: boolean;

  private readonly sheet = { left: spring("edge"), right: spring("edge"), top: spring("edge"), bottom: spring("edge") };
  private readonly bulge = { x: spring("bulge"), y: spring("bulge") };
  private readonly column = { at: spring("slide"), size: spring("pop") };
  private readonly row = { at: spring("slide"), size: spring("pop") };
  private readonly answerSize = spring("pop");
  private readonly squash = { column: spring("squash"), row: spring("squash"), answer: spring("squash"), settings: spring("squash") };
  private readonly lids = spring("blink");
  private readonly lift = spring("pop"); // 1 while a finger holds the answer, without elasticity
  private readonly emptied = spring("wave"); // 1 when the table's squares are empty
  private readonly settingsIcon = spring("spin");
  private readonly tuckedIn = spring("wave"); // 1 when the ways to share are inside their button
  private readonly springs = [
    ...Object.values(this.sheet), ...Object.values(this.bulge), ...Object.values(this.column), ...Object.values(this.row),
    this.answerSize, this.lift, ...Object.values(this.squash), this.lids, this.emptied, this.settingsIcon, this.tuckedIn,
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
    settingsIcon: element("settings-icon"),
    shaft: element("shaft"),
    head: element("head"),
    squashed: {
      column: element<HTMLElement>("column-tile"),
      row: element<HTMLElement>("row-tile"),
      answer: element<HTMLElement>("answer-tile"),
      settings: element<HTMLElement>("settings-button"),
    },
  };

  private readonly reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  private selection: Selection = { column: null, row: null, hidden: false };
  private held: Spring[] = [];
  private frame = 0;
  private lastTime = 0;
  private numbersMoved = false;
  private numbersShown = 1;
  private choices: HTMLElement[] = [];
  private readonly drawings: (() => void)[] = [];

  /** `numbers` are the table's products, row by row. */
  constructor(private readonly numbers: { text: HTMLElement; column: number; row: number }[]) {
    this.reduced.addEventListener("change", this.wake);
    window.addEventListener("resize", this.wake); // the eye keeps looking at the answer
    this.draw();
  }

  /** When the device asks for reduced motion, everything moves at once and in whole cells. */
  get still() {
    return this.reduced.matches;
  }

  /** Without elasticity, and unless the device asks for reduced motion, everything glides. */
  get glides() {
    return !this.elastic && !this.still;
  }

  /** Sends everything to where `selection` puts it, or to the finger while the sheet is being pulled. */
  follow(selection: Selection, pull: Pull) {
    const { sheet, squash } = this;
    const pulledColumn = this.reach(pull.column), pulledRow = this.reach(pull.row);
    const column = pulledColumn ?? selection.column, row = pulledRow ?? selection.row;
    this.aimMarker(this.column, column, pulledColumn !== null);
    this.aimMarker(this.row, row, pulledRow !== null);
    this.answerSize.target = column && row ? 1 : 0;
    this.lift.target = pull.held && this.glides ? 1 : 0;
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

  /** The finger lets go at this speed, in cells a second. What it held glides on from there. */
  letGo(columnSpeed: number, rowSpeed: number) {
    for (const spring of [this.sheet.right, this.column.at]) spring.velocity += columnSpeed;
    for (const spring of [this.sheet.bottom, this.row.at]) spring.velocity += rowSpeed;
  }

  /** Turns the settings button's dots into the arrow back to the table, or back into dots. */
  turnSettingsIcon(toArrow: boolean) {
    const target = toArrow ? 1 : 0;
    if (this.settingsIcon.target === target) return;
    this.settingsIcon.target = target;
    this.squash.settings.velocity = 6;
    this.wake();
  }

  /** Lets the ways to share pop out one after the other, or takes them back. */
  popOut(choices: HTMLElement[], out: boolean) {
    this.choices = choices;
    this.tuckedIn.target = out ? 0 : 1;
    this.wake();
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

  /** How far the sheet's edge follows a finger. Past the table's edges an elastic sheet resists, and a plain one stops. */
  private reach(edge: number | null) {
    if (edge === null || this.still) return null;
    const inside = clamp(edge, 1, 10);
    return this.elastic ? inside + Math.max(-0.6, (edge - inside) * 0.22) : inside;
  }

  /** An elastic value chases the finger that holds it. Without elasticity the finger takes it along. */
  private aim(spring: Spring, target: number, held: boolean) {
    if (held && this.glides) spring.carry(target);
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
    if (this.elastic && !this.still) {
      for (let left = elapsed; left > 0; left -= STEP) this.step(Math.min(STEP, left));
    } else {
      this.bulge.x.target = this.bulge.y.target = 0;
      for (const spring of this.springs) {
        if (this.still) spring.rest();
        else spring.glide(elapsed);
      }
    }
    const moving = this.springs.some(spring => spring.moving);
    if (moving) this.draw();
    else this.settle();
    this.frame = moving ? requestAnimationFrame(this.tick) : 0;
  };

  private step(seconds: number) {
    const { right, bottom } = this.sheet;
    // Pulling one way pinches the other sides in, like rubber; they wobble back afterwards.
    this.bulge.x.target = clamp(-(bottom.velocity * 0.13 + right.velocity * 0.1), -4.5, 4.5);
    this.bulge.y.target = clamp(-(right.velocity * 0.13 + bottom.velocity * 0.1), -4.5, 4.5);
    for (const spring of this.springs) spring.step(seconds, this.held.includes(spring));
  }

  private draw() {
    this.drawEye(); // reads the layout, so it comes before anything is moved
    this.drawSheet();
    this.drawMarkers();
    this.drawNumberSizes();
    this.drawSettingsIcon();
    this.drawChoices();
    for (const draw of this.drawings) draw();
    for (const name of ["column", "row", "answer", "settings"] as const) {
      const amount = clamp(this.squash[name].position, -0.3, 0.3);
      this.parts.squashed[name].style.scale = `${1 + amount} ${this.elastic ? 1 - amount : 1 + amount}`;
    }
  }

  private drawSheet() {
    const { sheet, bulge } = this;
    const left = 10.3 + sheet.left.position * 10, top = 10.3 + sheet.top.position * 10;
    const right = Math.max(left, 9.7 + sheet.right.position * 10), bottom = Math.max(top, 9.7 + sheet.bottom.position * 10);
    const width = right - left, height = bottom - top;
    const x = clamp(bulge.x.position * Math.min(1, height / 40), -width * 0.16, width * 0.16);
    const y = clamp(bulge.y.position * Math.min(1, width / 40), -height * 0.16, height * 0.16);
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
    const shown = remaining(this.emptied);
    if (shown === this.numbersShown) return;
    this.numbersShown = shown;
    const { column, row } = this.selection;
    for (const number of this.numbers) {
      const distance = Math.hypot(number.column - (column ?? number.column), number.row - (row ?? number.row));
      const near = 1 - 2 * distance / Math.hypot(9, 9); // from 1 at the answer to -1 in the farthest corner
      number.text.style.scale = String(shown + shown * (1 - shown) * near);
    }
  }

  /** How much something small stretches along the way it moves, when it is elastic. */
  stretch(velocity: number) {
    return this.elastic ? Math.min(0.4, Math.abs(velocity) * 0.016) : 0;
  }

  private drawMarkers() {
    const { column, row, answerSize, parts, sheet: { right, bottom } } = this;
    const size = (spring: Spring) => Math.max(0, spring.position);
    const along = this.stretch(column.at.velocity), down = this.stretch(row.at.velocity);
    set(parts.columnMarker, "transform", `translate(${10 + column.at.position * 10} 5) scale(${size(column.size) * (1 + along)} ${size(column.size) * (1 - along / 2)})`);
    set(parts.rowMarker, "transform", `translate(5 ${10 + row.at.position * 10}) scale(${size(row.size) * (1 - down / 2)} ${size(row.size) * (1 + down)})`);
    set(parts.answerMarker, "transform", `translate(${5 + right.position * 10} ${5 + bottom.position * 10}) scale(${size(answerSize) * (1 + 0.12 * this.lift.position)})`);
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

  /** The dots whirl three quarters of a turn, in the colors of the column and the row until they meet as an arrow. */
  private drawSettingsIcon() {
    const { parts, settingsIcon: { position: turned } } = this;
    set(parts.shaft, "d", shaftPath(turned));
    set(parts.head, "d", headPath(turned));
    set(parts.settingsIcon, "transform", `rotate(${-270 * turned})`);
    set(parts.settingsIcon, "stroke-width", String(5.2 - 2.6 * turned));
    parts.settingsIcon.style.setProperty("--tint", `${clamp(4 * turned * (1 - turned), 0, 1) * 100}%`);
  }

  private drawChoices() {
    this.choices.forEach((choice, index) => {
      choice.style.scale = String(sizeOf(this.tuckedIn, 1 - 2 * index / (this.choices.length - 1)));
    });
  }
}
