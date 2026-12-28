// The few things that must never break, tried as people use them: on the built website and in the built extension.
import { chromium, expect, test as base, type Page } from "@playwright/test";
import { createHash } from "node:crypto";
import { realpathSync } from "node:fs";
import { fill } from "../src/fill.ts";
import { en } from "../src/languages/en.ts";
import { he } from "../src/languages/he.ts";

const test = base.extend<{ noErrors: void }>({
  /** A page that throws an error fails its test, whatever the test looks at. */
  noErrors: [async ({ page }, use) => {
    const errors: Error[] = [];
    page.on("pageerror", error => errors.push(error));
    await use();
    expect(errors).toEqual([]);
  }, { auto: true }],
});

/** A button of the board: a square of the table, or with 0 a header. Column 0 of row 0 is the corner. */
const square = (page: Page, column: number, row: number) => page.locator("#cells > button").nth(row * 11 + column);
const middleOf = async (page: Page, column: number, row: number) => {
  const { x, y, width, height } = (await square(page, column, row).boundingBox())!;
  return [x + width / 2, y + height / 2] as const;
};
const equation = (page: Page) => page.locator(".equation");
const elasticity = (page: Page) => page.getByRole("slider");

/** The squares that the sheet covers: from which column and row, to which. */
const sheet = (page: Page) => page.locator("#sheet").evaluate((path: SVGPathElement) => {
  const { x, y, width, height } = path.getBBox();
  return [x, y, x + width, y + height].map(edge => Math.round(edge / 10));
});

/** What must hold without elasticity, at half of it, where the slider starts, and at its most. */
const ELASTICITIES = ["0", "50", "100"];

/** Opens the table with an elasticity, in percent. */
async function open(page: Page, percent: string) {
  await page.goto("#settings");
  await elasticity(page).fill(percent);
  await page.locator("#settings-button").click();
}

for (const [address, { name, code, direction, table }] of [["", he], ["en/", en]] as const) {
  test(`${name}: a column and a row show their answer`, async ({ page }) => {
    await page.goto(address);
    await expect(page.locator("html")).toHaveAttribute("lang", code);
    await expect(page.locator("html")).toHaveAttribute("dir", direction);
    await expect(page.locator("#hint")).toHaveText(table.start);

    await square(page, 7, 0).click();
    await square(page, 0, 8).click();
    await expect(equation(page)).toHaveText("7 × 8 = 56");
    await expect(page.locator("#hint")).toHaveText(fill(table.rows, { rows: 8, inEachRow: 7 }));
    await expect.poll(() => sheet(page)).toEqual([1, 1, 8, 9]);

    await square(page, 0, 0).click();
    await expect(equation(page)).toHaveText("? × ? = ?");
  });
}

for (const percent of ELASTICITIES) {
  test(`a pull takes the sheet to the square under the finger, with an elasticity of ${percent}%`, async ({ page }) => {
    await open(page, percent);
    await page.mouse.move(...await middleOf(page, 2, 3));
    await page.mouse.down();
    await expect(equation(page)).toHaveText("2 × 3 = 6");
    await page.mouse.move(...await middleOf(page, 7, 8), { steps: 10 });
    await expect(equation(page)).toHaveText("7 × 8 = 56");
    await page.waitForTimeout(100); // the finger rests: a sheet that is let go on the move carries on into the next square
    await page.mouse.up();
    await expect.poll(() => sheet(page)).toEqual([1, 1, 8, 9]);
    await expect(equation(page)).toHaveText("7 × 8 = 56");
  });
}

test("the eye hides the answer, and a touch on the answer shows it again", async ({ page }) => {
  await page.goto("");
  const answer = square(page, 7, 8), itsPlace = fill(he.table.square, { column: 7, row: 8 });
  await answer.click();
  await expect(answer).toHaveAccessibleName(`${itsPlace}, 56`);
  await expect(page.locator("#spoken-equation")).toHaveText(fill(he.table.equation, { column: 7, row: 8, answer: 56 }));

  await page.locator("#eye").click();
  await expect(equation(page)).toHaveText("7 × 8 = ?");
  // No number stays in the table to read the answer from, for eyes or for screen readers.
  await expect(answer.locator("span")).toBeHidden();
  await expect(answer).toHaveAccessibleName(itsPlace);
  await expect(page.locator("#spoken-equation")).toHaveText(fill(he.table.equation, { column: 7, row: 8, answer: he.table.hiddenAnswer }));

  await page.locator("#answer-tile").click();
  await expect(equation(page)).toHaveText("7 × 8 = 56");
  await expect(answer.locator("span")).toBeVisible();
});

test("the device remembers the elasticity and the painted colors", async ({ page }) => {
  await page.goto("#settings");
  await expect(elasticity(page)).toHaveValue("50");
  await elasticity(page).fill("20");

  // Takes the last drop, the darkest, and lets it fall on the columns' header.
  await page.goto("#colors");
  const drop = page.locator(".drop").last(), tile = page.locator("#column-tile");
  await drop.click();
  const paint = await drop.locator("path").evaluate(path => getComputedStyle(path).fill);
  await page.mouse.click(...await middleOf(page, 5, 0));
  await expect(tile).toHaveCSS("background-color", paint);

  await page.reload();
  await expect(tile).toHaveCSS("background-color", paint);
  await page.goto("#settings");
  await expect(elasticity(page)).toHaveValue("20");
});

test("the table makes room for the colors, and takes it back, in one even movement", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 763 }); // so low that the colors leave room only for the smaller layout
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto("");
  const places = () => page.evaluate(() => ["h1", ".equation", "#board"].flatMap(part => {
    const { top, height, width } = document.querySelector(part)!.getBoundingClientRect();
    return [top + height / 2, width];
  }));

  for (const go of [() => page.goto("#colors"), () => page.locator("#settings-button").click()]) {
    const moments = [await places()];
    await go();
    for (let frame = 0; frame < 20; frame++) {
      await page.clock.runFor(16);
      moments.push(await places());
    }
    const way = moments.at(-1)!.map((end, index) => end - moments[0][index]);
    expect(Math.abs(way[0])).toBeGreaterThan(50); // the title makes room
    way.forEach((distance, index) => {
      const steps = moments.slice(1).map((moment, frame) => (moment[index] - moments[frame][index]) * Math.sign(distance));
      expect(Math.min(...steps)).toBeGreaterThan(-0.1); // never back
      expect(Math.max(...steps)).toBeLessThan(Math.abs(distance) * 0.2 + 0.1); // never a jump
    });
  }
});

test("the table opens without internet after one visit, in every language", async ({ page, context }) => {
  await page.goto("");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; }); // the worker has saved the table
  await context.setOffline(true);
  const missing: string[] = [];
  page.on("requestfailed", request => missing.push(request.url()));

  for (const [address, { code }] of [["", he], ["en/", en]] as const) {
    await page.goto(address);
    await expect(page.locator("html")).toHaveAttribute("lang", code);
    await square(page, 7, 8).click();
    await expect(equation(page)).toHaveText("7 × 8 = 56");
    await page.evaluate(async () => { await document.fonts.ready; });
  }
  // The table's own files are in assets. Icons and other pages come from the internet.
  expect(missing.filter(file => file.includes("/assets/"))).toEqual([]);
});

for (const percent of ELASTICITIES) {
  test(`the sheet moves as it always did, with an elasticity of ${percent}%`, async ({ page }) => {
    // The test turns the clock by hand, so every frame comes at the same time on every computer.
    await page.clock.install({ time: 0 });
    await page.clock.pauseAt(1000);
    await open(page, percent);
    await page.clock.runFor(3000); // everything has come to rest
    // Frames come every 16 milliseconds. The press comes right on one, so the first frame is as long as the others.
    await page.clock.runFor(16 - await page.evaluate(() => performance.now() % 16));

    await square(page, 7, 8).click();
    const moments: string[] = [];
    for (let frame = 1; frame <= 30; frame++) {
      await page.clock.runFor(16);
      // Every third frame is enough: where things are depends on every frame before.
      if (frame % 3 === 0) moments.push(await page.evaluate(() => [
        document.querySelector("#sheet")!.getAttribute("d"),
        document.querySelector("#column-marker")!.getAttribute("transform"),
        document.querySelector("#answer-marker")!.getAttribute("transform"),
        document.querySelector<HTMLElement>("#answer-tile")!.style.scale,
      ].join("  ")));
    }
    // A thousandth is finer than anyone sees, and the same in every version of the browser.
    const rounded = moments.join("\n").replace(/\d+\.\d+/g, number => Number(number).toFixed(3));
    expect(rounded).toMatchSnapshot(`movement-${percent}.txt`);
  });
}

const EXTENSION = realpathSync(new URL("../dist-extension", import.meta.url));
/** Chrome names an extension that it loads from a folder after the folder's real place on the computer. */
const START = `chrome-extension://${createHash("sha256").update(EXTENSION).digest("hex").slice(0, 32)
  .replace(/./g, digit => String.fromCharCode(97 + parseInt(digit, 16)))}/start.html`;

const extensionTest = test.extend({
  /** A browser in Hebrew with the built extension, loaded as Chrome loads one. */
  context: async ({}, use) => {
    const context = await chromium.launchPersistentContext("", {
      channel: "chromium", // the browser that tests use otherwise runs no extensions
      locale: he.code,
      args: [`--disable-extensions-except=${EXTENSION}`, `--load-extension=${EXTENSION}`],
    });
    await use(context);
    await context.close();
  },
});

extensionTest("the extension opens in the browser's language, and remembers another one that was chosen", async ({ page }) => {
  await page.goto(START, { waitUntil: "commit" }); // the first page goes on to the table at once
  await expect(page).toHaveURL(/\/he\/popup\.html$/);
  await square(page, 7, 8).click();
  await expect(equation(page)).toHaveText("7 × 8 = 56");

  await page.locator("#settings-button").click();
  await page.locator(`#languages [lang=${en.code}]`).click();
  await expect(page).toHaveURL(/\/en\/popup\.html$/);
  await page.goto(START, { waitUntil: "commit" });
  await expect(page.locator("#hint")).toHaveText(en.table.start);
});
