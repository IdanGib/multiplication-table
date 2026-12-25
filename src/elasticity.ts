// The elasticity is one number from 0 to 1, and everything that it changes follows from it here.

/** How many times as elastic as at half everything is with an elasticity of 1. */
const MOST = 3;

/** A value that is `firm` without elasticity and `elastic` at half of it. It goes on the same way from there, faster and faster. */
export const relate = (elasticity: number, firm: number, elastic: number) =>
  firm + (elastic - firm) * (2 * elasticity) ** Math.log2(MOST);
