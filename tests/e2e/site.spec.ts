import { test, expect } from "@playwright/test";
import { projects } from "../../src/content/projects";
test("visitors can download the matching résumé in both languages", async ({
  page,
  request,
}) => {
  for (const lang of ["es", "en"]) {
    await page.goto("/" + lang + "/");
    const file = "johan-escobar-" + lang + ".pdf";
    const href = "/cv/" + file;
    for (const region of ["nav", ".hero", "#contact"]) {
      await expect(page.locator(region + " a[download]")).toHaveAttribute(
        "href",
        href,
      );
    }
    const response = await request.get(href);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/pdf");
    expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
    const pending = page.waitForEvent("download");
    await page.locator(".hero a[download]").click();
    const download = await pending;
    expect(download.suggestedFilename()).toBe(file);
    expect(await download.failure()).toBeNull();
  }
});
for (const width of [375, 768, 1440]) {
  test("portfolio at " + width, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/es/");
    await expect(page.locator("h1")).toContainText("Johan");
    await expect(page.locator("#sammir h2")).toHaveText("Sammir Technologies");
    await expect(page.locator("#sammir a")).toHaveAttribute(
      "href",
      "https://sammirtech.com",
    );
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
    for (const slug of ["", ...projects.map((p) => p.slug + "/")]) {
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
test("live contact configuration and invalid input", async ({
  page,
  request,
  baseURL,
}) => {
  test.skip(
    !process.env.TEST_URL && !process.env.WORKER_TEST,
    "Static preview excludes the Worker",
  );
  const config = await request.get("/api/contact");
  expect(config.status()).toBe(200);
  expect(config.headers()["cache-control"]).toContain("no-store");
  const data = await config.json();
  expect(Object.keys(data)).toEqual(["siteKey"]);
  const invalid = await request.post("/api/contact", {
    headers: { Origin: new URL(baseURL!).origin },
    data: { message: "Incomplete" },
  });
  expect(invalid.status()).toBe(400);
  expect(await invalid.json()).toEqual({ accepted: false });
  for (const locale of ["es", "en"]) {
    const loaded = page.waitForResponse(
      (res) => res.url().endsWith("/api/contact") && res.status() === 200,
    );
    await page.goto("/" + locale + "/");
    await loaded;
    await expect(page.locator("#contact form")).toHaveCount(
      data.siteKey ? 1 : 0,
    );
    if (data.siteKey) {
      await expect(page.locator("#contact form")).toContainText(
        locale === "es"
          ? "Usaré tu correo para responder a tu mensaje."
          : "I’ll use your email address to reply to your message.",
      );
    }
    await expect(page.locator("main")).not.toContainText(
      /Formspree|Cloudflare/i,
    );
    await expect(page.locator('#contact a[href^="mailto:"]')).toBeVisible();
  }
});
test("recruiters can find skills and supporting evidence in both languages", async ({
  page,
}) => {
  for (const lang of ["es", "en"]) {
    await page.goto("/" + lang + "/");
    const profile =
      "https://www.linkedin.com/in/johan-sammir-arango-escobar-184a2a38b";
    for (const section of [".hero", "#contact"]) {
      await expect(
        page.locator(section + ' a[href="' + profile + '"]'),
      ).toBeVisible();
    }
    await expect(page.locator(".hero small")).toContainText(/Full stack/i);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      (await page
        .locator('link[rel="canonical"]')
        .getAttribute("href")) as string,
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /^https:\/\/.+\/social\.png$/,
    );
    await page.locator('.hero a[href="#skills"]').click();
    const skills = page.locator("#skills");
    for (const tech of [
      "TypeScript",
      "JavaScript",
      "SQL",
      "React",
      "Node.js",
      "PostgreSQL",
      "PHP",
      "Java",
      "Python",
      "Playwright",
    ]) {
      await expect(skills).toContainText(tech);
    }
    await expect(skills.locator('a[href*="sj-aurum"]')).toHaveCount(1);
    await expect(skills.locator("a.practice")).toHaveCount(3);
    await expect(
      page.locator('meta[property="og:description"]'),
    ).toHaveAttribute("content", /TypeScript/);
  }
});
