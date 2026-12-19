import { test, expect } from "@playwright/test";
test("six additional labs and learning pages", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.mouse.move(260, 220);
  for (const id of ["aes", "sha", "ecc", "hmac", "caesar", "vigenere"]) {
    await page.locator('a.card[href="#' + id + '"]').click();
    const select = page.locator(".playback select").first();
    await expect(select).toBeVisible();
    const count = await select.locator("option").count();
    for (let i = 0; i < count; i++) {
      await select.selectOption(String(i));
      await expect(page.locator(".current")).toHaveAttribute(
        "data-step",
        id + "-" + (i + 1),
      );
      await expect(page.locator(".katex-error")).toHaveCount(0);
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.locator(".brand").click();
    await expect(
      page.locator('a.card[href="#' + id + '"] .completion'),
    ).toContainText("100%");
  }
  await page.click('a[href="#theory"]');
  await expect(page.locator(".topics button")).toHaveCount(8);
  for (const topic of await page.locator(".topics button").all()) {
    await topic.click();
    await expect(page.locator(".route button")).toHaveCount(4);
    await page.locator(".route button").last().click();
    await expect(page.locator(".explain b")).toHaveText("04");
    await expect(page.locator(".sheet").first()).toBeVisible();
    expect(
      await page
        .locator(".sheet table")
        .evaluateAll((tables) =>
          tables.every((table) =>
            Array.from(table.querySelectorAll("tbody tr")).every(
              (row) =>
                row.children.length === table.querySelectorAll("th").length,
            ),
          ),
        ),
    ).toBe(true);
    if ((await topic.innerText()) === "AES") {
      await expect(page.locator(".matrix b")).toHaveCount(16);
    }
    await expect(page.locator(".mathline .katex").first()).toBeVisible();
    await expect(page.locator(".katex-error")).toHaveCount(0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  for (const hash of ["practice", "attacks"]) {
    await page.click('a[href="#' + hash + '"]');
    await expect(page.locator(".pending h2")).toHaveText("В разработке");
    await expect(page.locator(".pending input")).toHaveCount(0);
  }
  await expect(page.locator("nav > :last-child")).toHaveText("Справочник");
  expect(errors).toEqual([]);
});
