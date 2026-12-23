/** A damped spring: `position` chases `target` and may overshoot on the way. */
export class Spring {
  velocity = 0;
  target: number;

  constructor(public position: number, private readonly stiffness: number, private readonly damping: number) {
    this.target = position;
  }

  get moving() {
    return Math.abs(this.position - this.target) > 0.002 || Math.abs(this.velocity) > 0.02;
  }

  /** Advances by `seconds`. A tight spring follows its target closely, for a value held by a finger. */
  step(seconds: number, tight = false) {
    const stiffness = tight ? 900 : this.stiffness;
    const damping = tight ? 40 : this.damping;
    this.velocity += ((this.target - this.position) * stiffness - this.velocity * damping) * seconds;
    this.position += this.velocity * seconds;
  }

  rest() {
    this.position = this.target;
    this.velocity = 0;
  }
}
