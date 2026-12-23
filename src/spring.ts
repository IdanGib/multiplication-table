/** For a value held by a finger: it follows its target closely. */
const TIGHT = { stiffness: 900, damping: 40 };

/** A value on its way to `target`: `step` bounces past it like rubber, and `glide` lands on it softly. */
export class Spring {
  velocity = 0;
  private goal: number;
  private rate: number; // of the glide under way

  /** `pace` is for gliding: it covers 90% of one unit in about `4 / pace` seconds. */
  constructor(public position: number, private readonly stiffness: number, private readonly damping: number, private readonly pace: number) {
    this.goal = position;
    this.rate = pace;
  }

  get target() {
    return this.goal;
  }

  /** The farther a glide goes, the longer it takes: about one and a half times as long for nine squares as for one. */
  set target(target: number) {
    if (target !== this.goal) this.rate = this.pace / Math.max(0.1, Math.abs(target - this.position)) ** 0.2;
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

  /** Advances by `seconds` as a spring with just enough damping not to bounce. It keeps the speed that it already has. */
  glide(seconds: number) {
    const offset = this.position - this.target;
    let push = this.velocity + this.rate * offset;
    if (push * offset < 0) push = 0; // any faster, and it would pass the target
    const fade = Math.exp(-this.rate * seconds), left = offset + push * seconds;
    this.position = this.target + left * fade;
    this.velocity = (push - this.rate * left) * fade;
  }

  /** Moves the target and the value together, as a finger does. A glide that is still under way goes on. */
  carry(target: number) {
    this.position += target - this.goal;
    this.goal = target;
  }

  rest() {
    this.position = this.target;
    this.velocity = 0;
  }
}
