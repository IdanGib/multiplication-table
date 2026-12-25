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
  const inks = [...app.querySelectorAll<HTMLElement>("#cells button, .title, .sign, .caption p, #eye, #settings-button")]; // what is written on the parts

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

    const x = place.x, y = place.y - DROP, shape = shapes[part], onGround = part === "ground";
    const { left, top, width } = (onGround ? panel : drawing).getBoundingClientRect();
    // The ground is painted in pixels, and the parts of the table are drawn 110 units wide.
    const set = (name: string, pixels: number) => onGround
      ? panel.style.setProperty(`--${name}`, `${pixels}px`)
      : gradient.setAttribute(name, String(pixels * 110 / width));
    set("cx", x - left);
    set("cy", y - top);
    const colored = onGround ? panel : gradient;
    colored.style.setProperty("--old", old[part]);
    colored.style.setProperty("--new", theme[part]);
    if (onGround) panel.toggleAttribute("data-flowing", true);
    else shape.style.fill = "url(#flow)";

    // What is written there and changes its color waits for the paint to reach it.
    const colors = inks.map(ink => getComputedStyle(ink).color);
    applyTheme(theme);
    const waiting = inks.map((ink, index) => ({ ink, color: colors[index] }))
      .filter(({ ink, color }) => getComputedStyle(ink).color !== color)
      .map(({ ink, color }) => {
        const { left, top, width, height } = ink.getBoundingClientRect();
        ink.style.cssText += `; color: ${color}; --color-neutral-content: ${color}; --color-neutral: ${old.ground}`; // the last two are the eye's
        return { ink, distance: Math.hypot(left + width / 2 - x, top + height / 2 - y) };
      });
    const reach = (ink: HTMLElement) => {
      for (const name of ["color", "--color-neutral-content", "--color-neutral"]) ink.style.removeProperty(name);
    };

    const edge = shape.getBoundingClientRect();
    flow = {
      far: Math.hypot(Math.max(x - edge.left, edge.right - x), Math.max(y - edge.top, edge.bottom - y)),
      draw: radius => {
        set("r", radius);
        for (const { ink, distance } of waiting) if (distance < radius) reach(ink);
      },
      end: () => {
        panel.removeAttribute("data-flowing");
        shape.style.fill = "";
        for (const { ink } of waiting) reach(ink);
      },
    };
    flow.draw(DROP);
    spread.position = spread.velocity = 0;
    motion.wake();
  };
}
