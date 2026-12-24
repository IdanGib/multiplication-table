// Stops a build whose colors would be hard to read or have no name, and says what to change. People can paint every part of
// a theme with every paint, so it looks at every mix that they can make.
import type { Plugin } from "vite";
import { LANGUAGES, type Language } from "./src/languages/index.ts";
import { PAINTS, themeColors, THEMES, type Theme } from "./src/themes.ts";

/** The lowest contrast allowed, as WCAG 2 measures it. */
const LIMITS = { text: 4.5, largeText: 3, shape: 3 };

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

/** `color-mix(in oklab, a share, b)`, which is how styles.css makes the card color. */
const mix = (a: Color, share: number, b: Color): Color =>
  fromOklab(toOklab(a).map((value, index) => value * share + toOklab(b)[index] * (1 - share)));

function contrast(a: Color, b: Color) {
  const [lighter, darker] = [a, b].map(([red, green, blue]) => 0.2126 * red + 0.7152 * green + 0.0722 * blue).sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

const PARTS = ["column", "row", "answer"] as const;
const SHADES = PAINTS.flatMap(({ light, dark }) => [light, dark]);

/** A theme as it is, and with every paint on its ground and on one of the parts. What the other parts have changes nothing there. */
const mixes = (theme: Theme): Theme[] => [theme.ground, ...SHADES].flatMap(ground => PARTS.flatMap(part =>
  [theme[part], ...SHADES].map(paint => ({ ...theme, ground, [part]: paint }))));

/** What is hard to read in a theme, one sentence for each problem. */
function readingProblems(theme: Theme) {
  const names = themeColors(theme), of = (name: string) => color(names[name]);
  const ground = of("color-neutral"), onGround = of("color-neutral-content"), text = of("color-base-content");
  const card = mix(text, 0.05, WHITE);
  const checks: [what: string, ratio: number, limit: number][] = [
    ["text on the ground", contrast(onGround, ground), LIMITS.text],
    ["quiet text (70%) on a card", contrast(over(text, card, 0.7), card), LIMITS.text],
    ["the question mark of a hidden answer", contrast(of("question-mark"), over(onGround, ground, 0.15)), LIMITS.largeText],
    ...PARTS.flatMap((part, index): typeof checks => {
      const name = ["primary", "secondary", "accent"][index];
      return [
        [`text on the ${part} color`, contrast(of(`color-${name}-content`), of(`color-${name}`)), LIMITS.text],
        [`the ${part}'s tile on the ground`, contrast(color(names[`${name}-tile-line`] ?? names[`color-${name}`]), ground), LIMITS.shape],
      ];
    }),
  ];
  return checks.filter(([, ratio, limit]) => ratio < limit)
    .map(([what, ratio, limit]) => `${what} has a contrast of ${ratio.toFixed(2)}, and needs ${limit}: ${PARTS.map(part => theme[part]).join(", ")} on ${theme.ground}, from "${theme.id}".`);
}

/** The names that a language lacks. */
const missingNames = ({ code, themes, paints }: Language) => [[THEMES, themes], [PAINTS, paints]].flatMap(([list, names]) =>
  (list as { id: string }[]).filter(({ id }) => !(id in names)).map(({ id }) => `"${id}" has no name in src/languages/${code}.ts.`));

export const themeLimits = (): Plugin => ({
  name: "theme-limits",
  buildStart() {
    const problems = [...new Set([...LANGUAGES.flatMap(missingNames), ...THEMES.flatMap(mixes).flatMap(readingProblems)])];
    if (problems.length) this.error(`${problems.slice(0, 10).join("\n")}\nThe colors are in src/themes.json and src/paints.json.`);
  },
});
