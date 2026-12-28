// How the table makes room for the paint box, and takes the room back. The page is laid out once, as it is in the end,
// and everything moves there from where it was. Laid out again on the way, it would jump wherever its sizes change in steps.

const DURATION = 200; // milliseconds

/** The middle of something, and how big it is. */
const placeOf = (thing: Element) => {
  const { x, y, width, height } = thing.getBoundingClientRect();
  let size = width;
  if (thing.id === "hint") { // it can break into other lines, and then the area of its letters stays
    const text = document.createRange();
    text.selectNodeContents(thing);
    size = Math.sqrt([...text.getClientRects()].reduce((area, line) => area + line.width * line.height, 0));
  }
  return { x: x + width / 2, y: y + height / 2, size };
};

/** The squares of the paper that an element lies on. */
const paperOf = (element: Element) => {
  const { backgroundPosition, backgroundSize } = getComputedStyle(element, "::before");
  return { backgroundPosition, backgroundSize };
};

/** Returns a function that opens or closes `box` above `app` with `change`, and moves everything to its new place. */
export function addGlide(box: HTMLElement, app: HTMLElement) {
  const [layout, panel, field, settings] = [".layout", ".panel", ".field", "#settings"].map(part => app.querySelector(part)!);
  // These keep their shape. What is around them stretches: the box, the panel and the paper.
  const things = [...layout.querySelectorAll(".title, .equation, #hint, #eye, #board"), app.querySelector("#settings-button")!];
  const look = () => ({
    height: box.getBoundingClientRect().height,
    panel: panel.getBoundingClientRect(),
    borderRadius: getComputedStyle(panel).borderRadius,
    papers: [layout, panel].map(paperOf),
    things: things.map(placeOf),
  });

  let moves: Animation[] = [], frame = 0;
  /** Moves an element from how it was to `to`, or to how it is now. */
  const move = (element: Element, from: Keyframe, to: Keyframe = {}, pseudoElement?: string) => {
    const animation = element.animate([from, to], { duration: DURATION, easing: "ease-in-out", pseudoElement });
    animation.pause();
    moves.push(animation);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    for (const animation of moves) animation.cancel();
    moves = [];
  };

  return (change: () => void) => {
    const old = look();
    stop();
    change();

    const { height, panel: edges } = look(), marginTop = `${old.height - height}px`;
    // The margin makes up for the box's height, so what is under it is not laid out again.
    move(box, { height: `${old.height}px`, marginBottom: `${height - old.height}px`, overflow: "clip" }, { height: `${height}px`, overflow: "clip" });
    move(settings, { marginTop });
    move(layout, { marginTop, ...old.papers[0] }, {}, "::before");
    // While the box closes, the panel's top is under it from the start: with less room than in the end, the texts would crowd.
    const down = old.panel.top - edges.top;
    move(panel, { marginTop: `${Math.max(0, down)}px`, ...old.papers[1] }, {}, "::before");
    move(panel, {
      margin: `${Math.min(0, down)}px ${edges.right - old.panel.right}px ${edges.bottom - old.panel.bottom}px ${old.panel.left - edges.left}px`,
      borderRadius: old.borderRadius,
    });
    move(field, { overflow: "visible" }, { overflow: "visible" }); // the table comes from outside it
    things.forEach((thing, index) => {
      const from = old.things[index], to = placeOf(thing); // the panel has its old edges again, and moves what is in it
      // `scale` itself is the springs' own.
      move(thing, { translate: `${from.x - to.x}px ${from.y - to.y}px`, transform: `scale(${from.size / to.size})` });
    });

    // By itself, the browser would run some of these ahead of the others.
    let start: number;
    const tick = (time: number) => {
      start ??= time;
      for (const animation of moves) animation.currentTime = time - start;
      if (time - start < DURATION) frame = requestAnimationFrame(tick);
      else stop();
    };
    frame = requestAnimationFrame(tick);
  };
}
