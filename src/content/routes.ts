import type { Lang } from "./projects";
export function path(lang: Lang, slug = "") {
  return (
    "/" +
    lang +
    "/" +
    (slug
      ? (lang === "es" ? "proyectos" : "projects") +
        "/" +
        (slug === "all" ? "" : slug + "/")
      : "")
  );
}
