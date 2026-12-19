import { github, path, type Lang } from "@/content/projects";
const cases = [
  [
    "Frontend",
    "Frontend",
    "JavaScript · React · Vite · HTML · CSS",
    "En Vías Buga, el mapa permite localizar daños viales y la línea de tiempo muestra qué ha pasado desde que se reportaron.",
    "In Vías Buga, the map locates road damage and the timeline shows what has happened since it was reported.",
    "vias-buga",
    "Vías Buga",
  ],
  [
    "Backend y lógica de negocio",
    "Backend and business logic",
    "TypeScript · Node.js · SQLite",
    "La caja guarda las ventas sin internet. Un número de revisión permite detectar cambios aunque una anulación deje el saldo igual.",
    "The till saves sales offline. A revision number tracks changes even when a reversal leaves the balance unchanged.",
    "billiard-management-system",
    "Billar y tejo",
  ],
  [
    "Bases de datos",
    "Databases",
    "SQL · PostgreSQL · PostGIS · Supabase",
    "En Vías Buga, cada reporte vincula un punto del mapa con un estado. Las funciones de base de datos gestionan los cambios de estado.",
    "Each Vías Buga report links a point on the map to its status. Database functions handle status changes.",
    "vias-buga",
    "Vías Buga",
  ],
  [
    "Comercio electrónico",
    "E-commerce",
    "Next.js · TypeScript · Prisma · PostgreSQL · Wompi",
    "Una prueba de integración simula dos confirmaciones del mismo pago y comprueba que el inventario se descuente una sola vez.",
    "An integration test simulates duplicate payment confirmations and checks that stock is deducted only once.",
    "sj-aurum",
    "SJ AURUM",
  ],
  [
    "Pruebas y despliegue",
    "Testing and deployment",
    "Git · Vitest · Playwright · GitHub Actions · Cloudflare Workers",
    "Este portafolio incluye pruebas de validación y navegación. GitHub Actions comprueba que la versión publicada en Cloudflare coincide con el commit que pasó las pruebas.",
    "This portfolio includes validation and browser tests. GitHub Actions checks that the release on Cloudflare matches the commit that passed the tests.",
    "",
    "GitHub Actions",
  ],
];
const foundations = [
  [
    "PHP",
    "js-sweet-whims",
    "Carrito de compras y consultas SQL con PDO",
    "Shopping cart and SQL queries with PDO",
  ],
  [
    "Java",
    "school-management-system",
    "Clases y cálculo de promedios académicos",
    "Classes and grade averages",
  ],
  [
    "Python",
    "penalty-game-python",
    "Validación de entradas y lógica de un juego de penaltis",
    "Input validation and penalty shootout logic",
  ],
];
export function Skills({ lang }: { lang: Lang }) {
  const es = lang === "es";
  return (
    <section
      className="split skills"
      id="skills"
      aria-labelledby="skills-heading"
    >
      <div>
        <small>{es ? "Desarrollo full stack" : "Full-stack development"}</small>
        <h2 id="skills-heading">{es ? "Habilidades" : "Skills"}</h2>
        <p>
          {es
            ? "Trabajo con TypeScript, JavaScript y SQL para conectar interfaces web con la lógica de negocio y los datos."
            : "I use TypeScript, JavaScript and SQL to connect web interfaces with business logic and data."}
        </p>
      </div>
      <div>
        {cases.map(([title, en, stack, desc, english, slug, name]) => (
          <div className="skill" key={title}>
            <h3>{es ? title : en}</h3>
            <strong>{stack}</strong>
            <p>{es ? desc : english}</p>
            <a
              href={
                slug
                  ? path(lang, slug)
                  : github + "/johan-escobar-portfolio/actions"
              }
            >
              {name} ↗
            </a>
          </div>
        ))}
        <div className="skill">
          <h3>
            {es ? "Otros lenguajes en práctica" : "Other languages in practice"}
          </h3>
          {foundations.map(([name, id, spanish, english]) => (
            <a className="practice" href={github + "/" + id} key={id}>
              <strong>{name}</strong>
              <span>{es ? spanish : english} ↗</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
