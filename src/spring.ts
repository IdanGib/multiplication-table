import { relate } from "./elasticity";

/** How one kind of movement feels. */
export interface Feel {
  /** The pace without elasticity: it covers 90% of one unit in about `4 / firm` seconds and stops there. */
  firm: number;
  /** The pace at half elasticity. */
  elastic: number;
  /** How much it swings around its target at half elasticity. 1 is not at all. */
  wobble: number;
}

/** What a finger holds chases it closely. */
const HELD = { elastic: 31.3, wobble: 1.44 };

/** A value on its way to `target`, as a damped spring moves it. */
export class Spring {
  velocity = 0;
  private goal: number;
  private distance = 1; // from where it set off

  constructor(public position: number, private readonly feel: Feel) {
    this.goal = position;
  }

  get target() {
    return this.goal;
  }

  set target(target: number) {
    if (target !== this.goal) this.distance = Math.max(0.1, Math.abs(target - this.position));
    this.goal = target;
  }

  get moving() {
    return Math.abs(this.position - this.target) > 0.002 || Math.abs(this.velocity) > 0.02;
  }

  /** Without elasticity, nine squares take about one and a half times as long as one. */
  private rate(elasticity: number, { firm, elastic }: Feel) {
    return 1 / relate(elasticity, this.distance ** 0.2 / firm, 1 / elastic);
  }

  /** Advances by `seconds`. This is the exact movement of a spring, so the length of the steps doesn't matter. */
  step(seconds: number, elasticity: number, held: boolean) {
    const feel = held ? { ...this.feel, ...HELD } : this.feel;
    const rate = this.rate(elasticity, feel), damping = 1 / relate(elasticity, 1, feel.wobble);
    const decay = rate * damping, swing = rate * Math.sqrt(1 - damping ** 2);
    const offset = this.position - this.target, push = this.velocity + decay * offset;
    const fade = Math.exp(-decay * seconds), turned = Math.cos(swing * seconds);
    const reached = swing ? Math.sin(swing * seconds) / swing : seconds; // without a swing it goes straight on
    const left = offset * turned + push * reached;
    this.position = this.target + left * fade;
    this.velocity = (push * turned - offset * swing ** 2 * reached - decay * left) * fade;
  }

  /** Moves the target with the finger that holds it. The value goes along by `hold`, from 0 to 1, and springs after it for the rest. */
  carry(target: number, hold: number) {
    this.position += (target - this.goal) * hold;
    this.goal = target;
  }

  /** Goes on at `speed` when a finger lets go, but no faster than what brings it to its target without passing it. */
  letGo(speed: number, elasticity: number) {
    const limit = (this.target - this.position) * this.rate(elasticity, this.feel);
    this.velocity += limit > 0 ? Math.min(speed, limit) : Math.max(speed, limit);
  }

  rest() {
    this.position = this.target;
    this.velocity = 0;
  }
}
