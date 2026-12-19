import { test, expect } from "@playwright/test";
for (const width of [375, 768, 1440]) {
  test("portfolio at " + width, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/es/");
    await expect(page.locator("h1")).toContainText("Johan");
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(() => document.body.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.screenshot({ path: "test-results/home-" + width + ".png" });
    if (width <= 950) await page.locator("#menu").click();
    await page.getByRole("navigation").getByText("Proyectos").click();
    await page.getByText("Leer caso", { exact: false }).first().click();
    await expect(page.locator("h1")).toContainText("Billar");
    await page.getByLabel("English").click();
    await expect(page.locator("article")).toContainText("Technical decision");
    await page.getByLabel("Toggle theme").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect(errors).toEqual([]);
  });
}
test("all localized pages respond", async ({ request }) => {
  for (const folder of ["es/proyectos", "en/projects"]) {
    for (const slug of [
      "",
      "billiard-management-system/",
      "vias-buga/",
      "sj-aurum/",
    ]) {
      expect((await request.get("/" + folder + "/" + slug)).status()).toBe(200);
    }
  }
  expect((await request.get("/missing-test/")).status()).toBe(404);
});
test("published contact and demo capture", async ({ page }) => {
  await page.goto("/es/");
  await expect(page.locator('#contact a[href^="mailto:"]')).toHaveAttribute(
    "href",
    "mailto:arangoescobarjohansammir@gmail.com",
  );
  const shot = page.locator("figure img").first();
  await shot.scrollIntoViewIfNeeded();
  await expect
    .poll(() => shot.evaluate((el) => (el as HTMLImageElement).naturalWidth))
    .toBe(1360);
});
