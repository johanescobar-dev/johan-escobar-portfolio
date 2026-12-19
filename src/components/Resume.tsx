import type { Lang } from "@/content/projects";

export function Resume({ lang }: { lang: Lang }) {
  return (
    <a download href={`/cv/johan-escobar-${lang}.pdf`}>
      {lang === "es" ? "Descargar CV" : "Download résumé"} ↓
    </a>
  );
}
