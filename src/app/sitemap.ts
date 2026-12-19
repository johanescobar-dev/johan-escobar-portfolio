import { base } from "@/content/site";
import { languages, path, projects } from "@/content/projects";
export const dynamic = "force-static";
export default function sitemap() {
  return languages.flatMap((lang) =>
    ["", "all", ...projects.map((p) => p.slug)].map((slug) => ({
      url: base + path(lang, slug),
    })),
  );
}
