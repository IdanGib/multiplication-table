// Stops a build whose color themes would be hard to read or have no name, and says what to change.
import type { Plugin } from "vite";
import { LANGUAGES } from "./src/languages/index.ts";
import { THEMES, type Theme } from "./src/themes.ts";

/** The lowest contrast allowed, as WCAG 2 measures it: 4.5 for text, 3 for large text. */
const LIMITS = { text: 4.5, largeText: 3 };

type Color = number[]; // red, green and blue in linear light, each from 0 to 1

const toLinear = (value: number) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
const fromLinear = (value: number) => (value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055);
const color = (hex: string): Color => [1, 3, 5].map(at => toLinear(parseInt(hex.slice(at, at + 2), 16) / 255));
const WHITE = color("#ffffff");

/** `top` painted over `under` with an opacity, as a browser does it for `text-base-content/70`. */
const over = (top: Color, under: Color, opacity: number): Color =>
  top.map((value, index) => toLinear(fromLinear(value) * opacity + fromLinear(under[index]) * (1 - opacity)));

const times = (matrix: number[][], [x, y, z]: number[]) => matrix.map(([a, b, c]) => a * x + b * y + c * z);
const toOklab = (rgb: Color) => times(
  [[0.2104542553, 0.793617785, -0.0040720468], [1.9779984951, -2.428592205, 0.4505937099], [0.0259040371, 0.7827717662, -0.808675766]],
  times([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]], rgb).map(Math.cbrt));
const fromOklab = (lab: number[]): Color => times(
  [[4.0767416621, -3.3077115913, 0.2309699292], [-1.2684380046, 2.6097574011, -0.3413193965], [-0.0041960863, -0.7034186147, 1.707614701]],
  times([[1, 0.3963377774, 0.2158037573], [1, -0.1055613458, -0.0638541728], [1, -0.0894841775, -1.291485548]], lab).map(value => value ** 3));

/** `color-mix(in oklab, a share, b)`, which is how styles.css makes the card color from the ground. */
const mix = (a: Color, share: number, b: Color): Color =>
  fromOklab(toOklab(a).map((value, index) => value * share + toOklab(b)[index] * (1 - share)));

function contrast(a: Color, b: Color) {
  const [lighter, darker] = [a, b].map(([red, green, blue]) => 0.2126 * red + 0.7152 * green + 0.0722 * blue).sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

/** What is wrong with a theme, one sentence for each problem. */
function themeProblems(theme: Theme) {
  const ground = color(theme.ground), answer = color(theme.answer), card = mix(ground, 0.05, WHITE);
  const checks: [what: string, ratio: number, limit: number][] = [
    ...(["column", "row", "answer"] as const).map(role =>
      [`the ground on the ${role} color`, contrast(ground, color(theme[role])), LIMITS.text] as [string, number, number]),
    ["quiet text (the ground at 70%) on a card", contrast(over(ground, card, 0.7), card), LIMITS.text],
    ["the question mark of a hidden answer (the answer color on white at 15% over the ground)", contrast(answer, over(WHITE, ground, 0.15)), LIMITS.largeText],
  ];
  return [
    ...checks.filter(([, ratio, limit]) => ratio < limit)
      .map(([what, ratio, limit]) => `Theme "${theme.id}": ${what} has a contrast of ${ratio.toFixed(2)}, and needs ${limit}.`),
    ...LANGUAGES.filter(({ themes }) => !(theme.id in themes)).map(({ code }) => `Theme "${theme.id}" has no name in src/languages/${code}.ts.`),
  ];
}

export const themeLimits = (): Plugin => ({
  name: "theme-limits",
  buildStart() {
    const problems = THEMES.flatMap(themeProblems);
    if (problems.length) this.error(`${problems.join("\n")}\nThe colors are in src/themes.json.`);
  },
});
