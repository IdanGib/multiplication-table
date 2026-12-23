/** Seconds that a glide takes, however far it goes. */
const GLIDE = 0.15;

/** For a value held by a finger: it follows its target closely. */
const TIGHT = { stiffness: 900, damping: 40, glide: 0.045 };

/** A damped spring: `position` chases `target`, either bouncing past it or gliding to it at an even speed. */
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

  /** Advances by `seconds` at the even speed that arrives in time. */
  glide(seconds: number, tight = false) {
    const time = tight ? Math.min(this.timeLeft, TIGHT.glide) : this.timeLeft;
    if (seconds >= time) return this.rest();
    this.velocity = (this.target - this.position) / time;
    this.position += this.velocity * seconds;
    this.timeLeft = time - seconds;
  }

  rest() {
    this.position = this.target;
    this.velocity = 0;
  }
}
