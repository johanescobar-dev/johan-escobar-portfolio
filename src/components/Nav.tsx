"use client";
import { useState } from "react";
import { Resume } from "./Resume";
import { path } from "@/content/routes";
import type { Lang } from "@/content/projects";
export function Nav({ lang, slug }: { lang: Lang; slug: string }) {
  const [open, set] = useState(false);
  const es = lang === "es",
    other = es ? "en" : "es";
  function theme() {
    const root = document.documentElement;
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try {
      localStorage.theme = root.dataset.theme;
    } catch {}
  }
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          set(false);
          document.getElementById("menu")?.focus();
        }
      }}
    >
      <a className="signature" href={path(lang)} aria-label="JE/ Johan Escobar">
        JE/
      </a>
      <nav id="links" data-open={open} onClick={() => set(false)}>
        {(es
          ? [
              "Inicio",
              "Sobre mí",
              "Proyectos",
              "Habilidades",
              "Formación",
              "Contacto",
            ]
          : ["Home", "About", "Projects", "Skills", "Education", "Contact"]
        ).map((name, i) => (
          <a
            key={name}
            href={
              path(lang) +
              ["", "#about", "#projects", "#skills", "#education", "#contact"][
                i
              ]
            }
          >
            {name}
          </a>
        ))}
        <Resume lang={lang} />
      </nav>
      <div className="tools">
        <a
          href={path(other, slug)}
          hrefLang={other}
          aria-label={es ? "ES / EN · English" : "EN / ES · Español"}
        >
          {es ? "ES / EN" : "EN / ES"}
        </a>
        <button
          aria-label={es ? "Cambiar tema" : "Toggle theme"}
          onClick={theme}
        >
          <svg width="19" height="19" viewBox="0 0 20 20" aria-hidden="true">
            <circle
              cx="10"
              cy="10"
              r="8"
              stroke="currentColor"
              fill="none"
              strokeWidth="2"
            />
            <path fill="currentColor" d="M10 2a8 8 0 0 0 0 16Z" />
          </svg>
        </button>
        <button
          id="menu"
          aria-controls="links"
          aria-expanded={open}
          onClick={() => set(!open)}
        >
          {open ? "×" : es ? "Menú" : "Menu"}
        </button>
      </div>
    </header>
  );
}
