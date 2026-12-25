import { clamp } from "./shapes";

/** Pixels that a finger moves before a press turns into a pull. */
const SLACK = 5;

/** The finger's speed is measured over this many milliseconds before it lets go. */
const RECENT = 70;

/** A sheet that is let go on the move lands in the square where it would be this many seconds later. */
const AHEAD = 0.06;

const squareAt = (edge: number) => clamp(Math.ceil(edge - 0.5), 1, 10);

/**
 * A finger's hold on one side of the sheet, along the columns or the rows. All places are in cells.
 * With a full `hold` the side is picked up where it is, and carries on when it is let go. Without any, it stretches to the finger at once.
 */
export class Grip {
  /** Where the finger pulls the side to. */
  edge: number;
  private readonly pressed: number;
  private readonly slack: number;
  private readonly trail: { time: number; edge: number }[] = [];

  constructor(private readonly start: number, cellSize: number, private readonly hold: number) {
    this.edge = this.pressed = squareAt(start + 0.5);
    this.slack = SLACK / cellSize;
  }

  /** `time` is in milliseconds, like that of an event. */
  move(finger: number, time: number) {
    const under = finger + 0.5;
    this.edge = under + (this.join(finger) - under) * this.hold;
    this.trail.push({ time, edge: clamp(this.edge, 1, 10) });
  }

  /** The square that the side is nearest to. */
  get square() {
    return squareAt(this.edge);
  }

  /** The side starts at the pressed square and is under the finger one cell later, so it never jumps there. */
  private join(finger: number) {
    const pulled = Math.max(0, Math.abs(finger - this.start) - this.slack), joined = Math.min(1, pulled);
    return this.pressed + Math.sign(finger - this.start) * (pulled + this.slack * joined) + (this.start + 0.5 - this.pressed) * joined;
  }

  /** What the side does when the finger lets go at `time`: its speed, in cells a second, and the square it lands in. */
  letGo(time: number) {
    const [first] = this.trail.filter(point => time - point.time < RECENT), last = this.trail.at(-1)!;
    const speed = first && time > first.time ? (last.edge - first.edge) / (time - first.time) * 1000 * this.hold : 0;
    return { speed, square: clamp(squareAt(last.edge + speed * AHEAD), this.square - 1, this.square + 1) };
  }
}
