import { test, expect, type Page } from "@playwright/test";
import { rsa } from "../src/algorithms/rsa";
import { dh } from "../src/algorithms/dh";
import { defaults } from "../src/algorithms/numbers";
function monitor(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  return errors;
}
async function fits(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
}
test("catalog, every step and restoration", async ({ page }) => {
  const errors = monitor(page);
  await page.goto("/");
  await expect(page.locator(".card")).toHaveCount(8);
  await fits(page);
  await page.locator(".categories").selectOption("1");
  await expect(page.locator(".card")).toHaveCount(2);
  await page.locator(".categories").selectOption("0");
  for (const id of ["rsa", "dh"] as const) {
    await page.locator('a.card[href="#' + id + '"]').click();
    const lesson = { rsa, dh }[id](defaults(id), false, (x) => x);
    for (const [i, s] of lesson.steps.entries()) {
      await page.locator(".playback select").first().selectOption(String(i));
      for (const selector of [".scene", ".current", ".code"])
        await expect(page.locator(selector)).toHaveAttribute("data-step", s.id);
      await expect(page.locator(".current .result")).toHaveText(s.result);
      await expect(page.locator(".line[aria-current] code")).toHaveText(
        s.lines.map((n) => lesson.python.split("\n")[n - 1]),
      );
      await expect(page.locator(".watch .chip")).toHaveText(
        Object.entries(s.observer).map(([k, v]) => k + " = " + v),
      );
      await expect(page.locator(".katex-error")).toHaveCount(0);
      await fits(page);
    }
    await page.getByRole("button", { name: "Назад", exact: true }).click();
    await expect(page.locator(".current")).toHaveAttribute(
      "data-step",
      id + "-" + (lesson.steps.length - 1),
    );
    await page.getByRole("button", { name: "Начать заново" }).click();
    await expect(page.locator(".current")).toHaveAttribute(
      "data-step",
      id + "-1",
    );
    await page.locator(".brand").click();
  }
  expect(errors).toEqual([]);
});
test("custom message, validation, large numbers, code and language", async ({
  page,
}) => {
  const errors = monitor(page);
  await page.goto("/#rsa");
  const mobile = page.locator(".mobileMenu");
  await page.waitForSelector(".scene");
  if (await mobile.isVisible()) await mobile.click();
  const p = page.locator("input[name=p]");
  await p.fill("9");
  await p.press("ArrowRight");
  await expect(page.locator(".scene")).toHaveAttribute("data-step", "rsa-1");
  await page.locator(".apply").click();
  await expect(page.getByRole("alert")).toBeVisible();
  await p.fill("61");
  await page.locator("input[name=message]").fill("Привет");
  await page.getByText("RSA-256", { exact: true }).click();
  await page.locator(".apply").click();
  await page.reload();
  await page.locator(".playback select").first().selectOption("12");
  await expect(page.locator(".current .result")).toContainText("Привет");
  await fits(page);
  await page.locator(".current .variables button").first().click();
  await expect(page.locator(".current small")).toBeVisible();
  await page.getByRole("button", { name: "На весь экран" }).click();
  await expect(page.locator(".code.large")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator("summary").click();
  await page.getByText("English", { exact: true }).click();
  await expect(page.locator(".status")).toContainText("Message recovered");
  await fits(page);
  expect(errors).toEqual([]);
});
test("keyboard, real timer, pause, speed and reset", async ({ page }) => {
  const errors = monitor(page);
  await page.goto("/#dh");
  await page.locator(".playback select").last().selectOption("2");
  await page.locator(".status").click();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".scene")).toHaveAttribute("data-step", "dh-2");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Space");
  await expect(page.locator(".scene")).toHaveAttribute("data-step", "dh-2", {
    timeout: 6000,
  });
  await page.keyboard.press("Space");
  await expect(
    page.getByRole("button", { name: "Воспроизвести" }),
  ).toBeVisible();
  await page.waitForTimeout(2600);
  await expect(page.locator(".scene")).toHaveAttribute("data-step", "dh-2");
  expect(errors).toEqual([]);
});
