// The elasticity is one number from 0 to 1, and everything that it changes follows from it here.

/** A value that is `firm` without elasticity and `elastic` at half of it. More elasticity changes it further by the same steps. */
export const relate = (elasticity: number, firm: number, elastic: number) => firm + (elastic - firm) * elasticity * 2;
