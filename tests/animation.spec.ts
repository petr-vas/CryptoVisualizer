import { test, expect } from "@playwright/test";

test("eye and packet share direction, speed, pause and return to rest", async ({
  page,
}) => {
  await page.goto("/#rsa");
  const speed = page.locator(".playback select").last();
  const step = page.locator(".playback select").first();
  await speed.selectOption("0.25");
  await step.selectOption("9");
  const sample = () =>
    page.evaluate(() => {
      const eye = new DOMMatrix(
        getComputedStyle(document.querySelector(".gaze")!).transform,
      );
      const packet = document.querySelector<HTMLElement>(".packet")!;
      return { x: eye.e, y: eye.f, packet: parseFloat(packet.style.left) };
    });
  await expect.poll(async () => (await sample()).x).toBeLessThan(-130);
  await page.locator(".controls .play").click();
  await expect
    .poll(async () => (await sample()).packet, { timeout: 10000 })
    .toBeGreaterThan(32);
  await page.locator(".controls .play").click();
  await page.waitForTimeout(100);
  const paused = await sample();
  expect(paused.y).toBeGreaterThan(50);
  expect(Math.abs(paused.x - (202 * (paused.packet - 50)) / 29)).toBeLessThan(
    3,
  );
  await page.waitForTimeout(220);
  expect(await sample()).toEqual(paused);
  await speed.selectOption("1");
  await page.locator(".controls .play").click();
  await expect
    .poll(async () => (await sample()).x, { intervals: [50] })
    .toBeGreaterThan(150);
  await expect.poll(async () => (await sample()).y).toBe(0);
  await step.selectOption("6");
  await expect
    .poll(async () => (await sample()).x, { intervals: [50] })
    .toBeGreaterThan(140);
  await expect
    .poll(async () => (await sample()).x, { intervals: [50] })
    .toBeLessThan(-140);
  await expect(
    page.locator(".line.indented").first().locator("code"),
  ).toHaveJSProperty("textContent", "    p = 61");
});

test("reduced motion goes straight to the delivered state", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#dh");
  await page.locator(".playback select").first().selectOption("5");
  await expect(page.locator(".packet")).toHaveCount(2);
  await expect(page.locator(".packet").first()).toHaveAttribute(
    "style",
    /left: 79%/,
  );
  await expect(page.locator(".packet").last()).toHaveAttribute(
    "style",
    /left: 21%/,
  );
  await expect(page.locator(".breath").first()).toHaveCSS(
    "animation-name",
    "none",
  );
  await expect(page.locator(".streak").first()).toBeHidden();
});

test("next and autoplay reveal the computation in stages", async ({ page }) => {
  await page.goto("/#rsa");
  await page.getByRole("button", { name: "Далее", exact: true }).click();
  const result = page.locator(".current .result");
  await page.waitForTimeout(850);
  await expect(page.locator(".current .formula").first()).toBeVisible();
  await expect(result).toBeHidden();
  await expect(page.locator(".bob .public")).toBeHidden();
  await page.locator(".play").click();
  await page.waitForTimeout(350);
  await page.locator(".play").click();
  await page.waitForTimeout(2500);
  await expect(result).toBeHidden();
  await page.locator(".play").click();
  await expect(result).toBeVisible();
  await expect(page.locator(".bob .public")).toBeVisible();
  await expect(page.locator(".current p")).toBeHidden();
  await expect(page.locator(".current p")).toBeVisible();
  await expect(page.locator(".current")).toHaveAttribute("data-step", "rsa-3");
  await expect(result).toBeHidden();
});
