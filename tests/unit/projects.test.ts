import { expect, test } from "vitest";
import { projects, path, languages } from "../../src/content/projects";
test("each localized case has a unique link", () => {
  const urls = languages.flatMap((l) => projects.map((p) => path(l, p.slug)));
  expect(new Set(urls).size).toBe(6);
  expect(path("es", "all")).toBe("/es/proyectos/");
  expect(path("en", "vias-buga")).toBe("/en/projects/vias-buga/");
});
