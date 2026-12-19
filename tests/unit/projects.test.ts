import { expect, test } from "vitest";
import { projects, path, languages } from "../../src/content/projects";
test("each localized case has a unique link", () => {
  const urls = languages.flatMap((l) => projects.map((p) => path(l, p.slug)));
  expect(new Set(urls).size).toBe(projects.length * languages.length);
  expect(path("es", "all")).toBe("/es/proyectos/");
  expect(path("en", "vias-buga")).toBe("/en/projects/vias-buga/");
});
import { base } from "../../src/content/site";
test("canonical origin is a valid HTTPS URL", () => {
  expect(new URL(base).protocol).toBe("https:");
});
