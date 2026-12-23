/** For a value held by a finger: it follows its target closely. */
const TIGHT = { stiffness: 900, damping: 40 };

/** A damped spring: `position` chases `target`, either bouncing past it or gliding straight to it. */
export class Spring {
  velocity = 0;
  target: number;

  constructor(public position: number, private readonly stiffness: number, private readonly damping: number) {
    this.target = position;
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

  /** Advances by `seconds` without any bounce. It slows down as fast as the bounce would fade, so both take equally long. */
  glide(seconds: number, tight = false) {
    const damping = tight ? TIGHT.damping : this.damping;
    this.velocity = 0;
    this.position += (this.target - this.position) * (1 - Math.exp(-damping / 2 * seconds));
  }

  rest() {
    this.position = this.target;
    this.velocity = 0;
  }
}
