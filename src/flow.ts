// How a theme shows. The color that a drop of paint brings flows out from where the drop lands, over the whole part.
import { spring, type Motion } from "./motion";
import { applyTheme } from "./settings";
import { PARTS, type Theme } from "./themes";

export interface Place { x: number; y: number }

const DROP = 12; // the paint starts as a circle as big as the drop, with its middle this far above the drop's lower end, in pixels

/** Returns a function that shows a theme. With a place, the color that is new flows out from there, and the old one stays around it. */
export function addFlow(app: HTMLElement, motion: Motion) {
  const find = <T extends Element = SVGElement>(selector: string) => app.querySelector<T>(selector)!;
  const drawing = find("#board svg"), gradient = find("#flow"), panel = find<HTMLElement>(".panel");
  const shapes = { column: find("#column-bar"), row: find("#row-bar"), answer: find("#sheet"), ground: panel };
  const numbers = [...app.querySelectorAll<HTMLElement>("#cells button")];

  let shown: Theme | undefined;
  let flow: { far: number; draw: (radius: number) => void; end: () => void } | undefined;
  const end = () => {
    flow?.end();
    flow = undefined;
  };
  const spread = spring("spin"); // 1 when the paint covers the part
  spread.target = 1;
  motion.add([spread], () => {
    if (spread.position < 0.98) flow?.draw(DROP + spread.position * flow.far);
    else end();
  });

  return (theme: Theme, place?: Place) => {
    const old = shown, part = old && PARTS.find(part => theme[part] !== old[part]);
    shown = theme;
    if (!part) return applyTheme(theme); // a flow that is under way goes on
    end();
    if (!place || motion.still) return applyTheme(theme);

    const x = place.x, y = place.y - DROP, shape = shapes[part];
    // The parts of the table are drawn 110 units wide, and the ground in pixels.
    const { left, top, width } = (part === "ground" ? panel : drawing).getBoundingClientRect(), unit = part === "ground" ? 1 : 110 / width;
    const set = (name: string, pixels: number) => {
      gradient.setAttribute(name, String(pixels * unit));
      panel.style.setProperty(`--${name}`, `${pixels}px`);
    };
    set("cx", x - left);
    set("cy", y - top);
    app.style.setProperty("--old", old[part]);
    app.style.setProperty("--new", theme[part]);
    if (part === "ground") panel.toggleAttribute("data-flowing", true);
    else shape.style.fill = "url(#flow)";

    // A number that changes its color waits for the paint to reach it.
    const colors = numbers.map(number => getComputedStyle(number).color);
    applyTheme(theme);
    const waiting = numbers.map((number, index) => ({ number, color: colors[index] }))
      .filter(({ number, color }) => getComputedStyle(number).color !== color)
      .map(({ number, color }) => {
        const { left, top, width, height } = number.getBoundingClientRect();
        number.style.color = color;
        return { number, distance: Math.hypot(left + width / 2 - x, top + height / 2 - y) };
      });

    const edge = shape.getBoundingClientRect();
    flow = {
      far: Math.hypot(Math.max(x - edge.left, edge.right - x), Math.max(y - edge.top, edge.bottom - y)),
      draw: radius => {
        set("r", radius);
        for (const { number, distance } of waiting) if (distance < radius) number.style.color = "";
      },
      end: () => {
        panel.removeAttribute("data-flowing");
        shape.style.fill = "";
        for (const { number } of waiting) number.style.color = "";
      },
    };
    flow.draw(DROP);
    spread.position = spread.velocity = 0;
    motion.wake();
  };
}
