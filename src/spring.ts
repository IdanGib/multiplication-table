import { clamp } from "./shapes";

/** Seconds that a glide takes, however far it goes. */
const GLIDE = 0.3;

/** For a value held by a finger: it follows its target closely. */
const TIGHT = { stiffness: 900, damping: 40, glide: 0.066 };

/** A damped spring: `position` chases `target`, either bouncing past it or gliding straight to it. */
export class Spring {
  velocity = 0;
  private goal: number;
  private timeLeft = 0; // until a glide arrives

  constructor(public position: number, private readonly stiffness: number, private readonly damping: number) {
    this.goal = position;
  }

  get target() {
    return this.goal;
  }

  set target(target: number) {
    if (target !== this.goal) this.timeLeft = GLIDE;
    this.goal = target;
  }

  get moving() {
    return Math.abs(this.position - this.target) > 0.002 || Math.abs(this.velocity) > 0.02;
  }

  /** Advances by `seconds`, and may overshoot on the way. */
  step(seconds: number, tight = false) {
    const stiffness = tight ? TIGHT.stiffness : this.stiffness;
    const damping = tight ? TIGHT.damping : this.damping;
    this.velocity += ((this.target - this.position) * stiffness - this.velocity * damping) * seconds;
    this.position += this.velocity * seconds;
  }

  /**
   * Advances by `seconds` along a curve that starts softly and stops exactly at the target.
   * When the target changes on the way, a new curve continues at the current speed.
   */
  glide(seconds: number, tight = false) {
    const time = tight ? Math.min(this.timeLeft, TIGHT.glide) : this.timeLeft;
    if (seconds >= time) return this.rest();
    const distance = this.target - this.position;
    // Any faster, or in the other direction, the curve would first carry it past the target or away from it.
    const fastest = 3 * distance / time;
    const speed = clamp(this.velocity, Math.min(0, fastest), Math.max(0, fastest));
    const part = seconds / time;
    this.position += speed * seconds * (1 - part) ** 2 + distance * part ** 2 * (3 - 2 * part);
    this.velocity = speed * (1 - part) * (1 - 3 * part) + 6 * distance / time * part * (1 - part);
    this.timeLeft = time - seconds;
  }

  rest() {
    this.position = this.target;
    this.velocity = 0;
  }
}
