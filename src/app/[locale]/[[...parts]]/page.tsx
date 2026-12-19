import { Skills } from "@/components/Skills";
import { Resume } from "@/components/Resume";
import { notFound } from "next/navigation";
import { createTranslator } from "next-intl";
import { Nav } from "@/components/Nav";
import Mark from "@/components/Mark";
import {
  Lang,
  projects,
  sourceUrl,
  catalog,
  github,
  company,
  path,
} from "@/content/projects";
import { Contact } from "@/components/Contact";

type Props = { params: Promise<{ locale: Lang; parts?: string[] }> };
export function generateStaticParams({
  params,
}: {
  params: { locale: string };
}) {
  const folder = params.locale === "es" ? "proyectos" : "projects";
  return [
    { parts: [] },
    { parts: [folder] },
    ...projects.map((p) => ({ parts: [folder, p.slug] })),
  ];
}
import Image from "next/image";
import { base, email, linkedin } from "@/content/site";
export async function generateMetadata({ params }: Props) {
  const { locale, parts } = await params;
  const slug = parts?.[1] || (parts?.length ? "all" : "");
  const project = projects.find((p) => p.slug === slug);
  const title = [
    project?.title ||
      (slug ? (locale === "es" ? "Proyectos" : "Projects") : ""),
    "Johan Escobar",
    locale === "es"
      ? "Desarrollador de software full stack"
      : "Full Stack Software Developer",
  ]
    .filter(Boolean)
    .join(" · ");
  const description =
    project?.[locale][1] ||
    (locale === "es"
      ? "Desarrollador full stack en Buga, Colombia. Proyectos con TypeScript, React, Node.js y PostgreSQL. Explora el código, las demos y mi hoja de vida."
      : "Full stack developer in Buga, Colombia. Explore my TypeScript, React, Node.js and PostgreSQL projects, source code, live demos and résumé.");
  return {
    title,
    description,
    alternates: base
      ? {
          canonical: base + path(locale, slug),
          languages: {
            es: base + path("es", slug),
            en: base + path("en", slug),
          },
        }
      : undefined,
    openGraph: {
      title,
      description,
      type: "website",
      url: base + path(locale, slug),
      locale: locale === "es" ? "es_CO" : "en_US",
      siteName: "Johan Escobar",
      images: [
        {
          url: base + "/social.png",
          width: 1200,
          height: 630,
          alt: "Johan Escobar · Software Developer · TypeScript, React, Node.js, PostgreSQL",
        },
      ],
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
export default async function Page({ params }: Props) {
  const { locale: l, parts } = await params;
  const es = l === "es",
    slug = parts?.[1] || (parts?.length ? "all" : ""),
    p = projects.find((a) => a.slug === slug);
  const t = createTranslator({
    locale: l,
    messages: es
      ? {
          cases: "Proyectos destacados",
          all: "Catálogo",
          read: "Leer caso",
          code: "Código",
          demo: "Demostración",
          next: "Siguiente caso",
        }
      : {
          cases: "Featured projects",
          all: "All projects",
          read: "Read case",
          code: "Source",
          demo: "Demo",
          next: "Next case",
        },
  });
  if (slug && slug !== "all" && !p) notFound();
  return (
    <div className="wrap">
      <a className="skip" href="#main">
        {es ? "Ir al contenido" : "Skip to content"}
      </a>
      <Nav lang={l} slug={slug} />
      <main id="main">
        {!slug && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "ProfilePage",
                url: base + path(l),
                mainEntity: {
                  "@type": "Person",
                  name: "Johan Escobar",
                  jobTitle: "Software Developer",
                  affiliation: {
                    "@type": "Organization",
                    name: "Sammir Technologies",
                    url: company,
                  },
                  sameAs: [github, linkedin],
                  knowsAbout: [
                    "TypeScript",
                    "JavaScript",
                    "SQL",
                    "React",
                    "Node.js",
                    "PostgreSQL",
                  ],
                },
              }),
            }}
          />
        )}
        {!slug && (
          <section className="hero">
            <small>
              {es
                ? "Desarrollador de software · Full stack"
                : "Software Developer · Full stack"}
            </small>
            <h1>
              Johan
              <br />
              Escobar<span>.</span>
            </h1>
            <Mark />
            <p>
              {es
                ? "Desarrollo aplicaciones con TypeScript, React, Node.js y PostgreSQL. He trabajado en una caja que registra ventas sin internet y en un mapa para reportar daños viales en Buga, Colombia."
                : "I build applications with TypeScript, React, Node.js and PostgreSQL. My projects include an offline point of sale and a map for reporting road damage in Buga, Colombia."}
            </p>
            <div className="actions">
              <a href="#projects">{es ? "Ver proyectos" : "View projects"} ↓</a>
              <Resume lang={l} />
              <a href="#skills">{es ? "Tecnologías" : "Tech stack"} ↓</a>
              <a href={github}>GitHub ↗</a>
              <a href={linkedin}>LinkedIn ↗</a>
              <a href="#contact">{es ? "Contacto" : "Contact"} ↘</a>
            </div>
          </section>
        )}
        {p ? (
          <article>
            <a className="label" href={path(l, "all")}>
              ← {t("all")}
            </a>
            <h1>{p.title}</h1>
            <small>{p.tech.join(" · ")}</small>
            {p.imported && !es && <p>Case study in Spanish</p>}
            <h2>{p[l][0]}</h2>
            <p>{p[l][1]}</p>
            {p === projects[0] && <Shot es={es} />}
            <h3>
              {p.labels?.[1] ||
                (es ? "Decisión técnica" : "Technical decision")}
            </h3>
            <p>{p[l][2]}</p>
            <h3>
              {p.labels?.[2] ||
                (es ? "Alcance y verificación" : "Scope and verification")}
            </h3>
            <p>{p[l][3]}</p>
            <div className="actions">
              {p.file && (
                <a href={github + "/" + slug + "/blob/main/" + p.file}>
                  {es ? "Ver implementación" : "Inspect source"} ↗
                </a>
              )}
              {sourceUrl(p) && <a href={sourceUrl(p)}>{t("code")} ↗</a>}
              {p.imported && (
                <>
                  <a download href={"/fichas/" + slug + ".pdf"}>
                    {es ? "Ficha PDF" : "Download PDF"} ↓
                  </a>
                  <a download href={"/fichas/" + slug + ".png"}>
                    {es ? "Descargar QR" : "Download QR"} ↓
                  </a>
                </>
              )}
              {p.demo ? (
                <a href={p.demo}>{t("demo")} ↗</a>
              ) : p.imported ? null : (
                <small>
                  {es ? "Sin demo confirmada" : "No confirmed demo"}
                </small>
              )}
            </div>
            <a
              className="row"
              href={path(
                l,
                projects[(projects.indexOf(p) + 1) % projects.length].slug,
              )}
            >
              {t("next")} →
            </a>
          </article>
        ) : (
          <>
            {slug && <h1 className="title">{t("all")}</h1>}
            <section id="projects">
              <div className="index">
                <span>
                  01 / {String(projects.length).padStart(2, "0")}　 {t("cases")}
                </span>
                {!slug && <a href={path(l, "all")}>{t("all")} ↗</a>}
              </div>
              {projects.map((item, i) => (
                <div key={item.slug} className={"feature f" + i}>
                  <div>
                    <small>
                      {String(i + 1).padStart(2, "0")}　/　
                      {item.tech.slice(0, 3).join(" · ")}
                    </small>
                    <h2>
                      <a href={path(l, item.slug)}>{item.title}</a>
                    </h2>
                    <p>
                      {item[l][0]} {item[l][1]}
                    </p>
                    <div className="actions">
                      <a href={path(l, item.slug)}>{t("read")} ↗</a>
                      {sourceUrl(item) && (
                        <a href={sourceUrl(item)}>{t("code")} ↗</a>
                      )}
                    </div>
                  </div>
                  {i === 0 ? (
                    <Shot es={es} />
                  ) : (
                    <div className="sequence">
                      {(item.imported
                        ? item.tech.slice(0, 3)
                        : i === 1
                          ? es
                            ? ["Reporte", "Asignación", "Seguimiento"]
                            : ["Report", "Assignment", "Tracking"]
                          : es
                            ? ["Pedido", "Reserva", "Pago"]
                            : ["Order", "Reservation", "Payment"]
                      ).map((s, k) => (
                        <div key={k}>
                          <small>0{k + 1}</small> {s}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </section>
            {slug ? (
              catalog.map(([name, id, tech]) => (
                <a className="row" key={id} href={github + "/" + id}>
                  {name}
                  <small>{tech} ↗</small>
                </a>
              ))
            ) : (
              <>
                <section id="about" className="split">
                  <h2>{es ? "Sobre mí" : "About me"}</h2>
                  <div>
                    <p>
                      {es
                        ? "Soy Johan Escobar, técnico en Programación de Software Libre. Planeo iniciar el tecnólogo en Desarrollo de Software en IUTEDE en enero de 2027. Me interesa cómo se conectan las acciones de una persona con los datos que guarda una aplicación."
                        : "I’m Johan Escobar. I completed a technical qualification in free software programming and plan to begin a technology degree in software development at IUTEDE in January 2027. I’m interested in how user actions translate into the data an application stores."}
                    </p>
                  </div>
                </section>
                <section
                  id="sammir"
                  className="split"
                  aria-labelledby="company-title"
                >
                  <div>
                    <small>
                      {es ? "Fundador · Colombia" : "Founder · Colombia"}
                    </small>
                    <h2 id="company-title">Sammir Technologies</h2>
                  </div>
                  <div>
                    <p>
                      {es
                        ? "Fundé Sammir Technologies para ayudar a las empresas a resolver problemas cotidianos con software. Una tienda en línea, por ejemplo, necesita conectar lo que ve el comprador en el catálogo con la forma en que el negocio recibe y gestiona cada pedido."
                        : "I founded Sammir Technologies to help businesses solve everyday problems with software. An online store, for example, needs to connect what shoppers see in the catalog with how the business receives and manages each order."}
                    </p>
                    <p className="mt-4">
                      {es
                        ? "Sammir ofrece desarrollo web, comercio electrónico, software a medida y automatización de procesos."
                        : "Sammir offers web development, e-commerce, custom software and process automation."}
                    </p>
                    <a className="label" href={company}>
                      sammirtech.com ↗
                    </a>
                  </div>
                </section>
                <Skills lang={l} />
                <section className="split" id="education">
                  <h2>{es ? "Formación" : "Education"}</h2>
                  <div>
                    <small>
                      IUTEDE · Guadalajara de Buga, Valle del Cauca, Colombia
                    </small>
                    <h3>
                      {es
                        ? "Tecnólogo en Desarrollo de Software"
                        : "Technology degree in Software Development"}
                    </h3>
                    {es
                      ? "Previsto de enero a diciembre de 2027"
                      : "Planned for January to December 2027"}
                    <h3>
                      {es
                        ? "Técnico en Programación de Software Libre"
                        : "Technical qualification in Free Software Programming"}
                    </h3>
                    {es
                      ? "Finalizado · enero de 2025 a noviembre de 2026"
                      : "Completed · January 2025 to November 2026"}
                  </div>
                </section>
                <section className="split" id="contact">
                  <h2>{es ? "Contacto" : "Contact"}</h2>
                  <div>
                    <p>
                      {es
                        ? "Busco oportunidades de desarrollo full stack. Si tienes una vacante, cuéntame sobre el equipo, el producto y las tecnologías que usan."
                        : "I’m looking for full stack development opportunities. If you’re hiring, I’d love to hear about your team, product and tech stack."}
                    </p>
                    <div className="actions">
                      <Resume lang={l} />
                      <a href={linkedin}>LinkedIn ↗</a>
                      <a href={github}>GitHub ↗</a>
                    </div>
                    <p>
                      <a className="email" href={"mailto:" + email}>
                        {email}
                      </a>
                    </p>
                    <Contact es={es} />
                  </div>
                </section>
              </>
            )}
          </>
        )}
      </main>
      <footer>
        © {new Date().getFullYear()} Johan Escobar{" "}
        <a href="#main">↑ {es ? "Volver arriba" : "Back to top"}</a>
      </footer>
    </div>
  );
}
function Shot({ es }: { es: boolean }) {
  return (
    <figure>
      <a href="/billar.png">
        <Image
          width={1360}
          height={880}
          src="/billar.png"
          alt={
            es
              ? "Alertas del panel remoto de Billar y tejo con aviso de sincronización atrasada"
              : "Billar y tejo remote dashboard with a delayed synchronization warning"
          }
        />
      </a>
      <figcaption>
        {es
          ? "Panel remoto · Datos de demostración · Ampliar ↗"
          : "Remote dashboard · Demo data · Enlarge ↗"}
      </figcaption>
    </figure>
  );
}
