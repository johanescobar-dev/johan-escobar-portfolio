import { z } from "zod";
import imported from "./imported.json";
export const github = "https://github.com/johanescobar-dev";
export const company = "https://sammirtech.com";
export const languages = ["es", "en"] as const;
export type Lang = (typeof languages)[number];
const story = z.tuple([
  z.string().min(1),
  z.string().min(1),
  z.string().min(1),
  z.string().min(1),
]);
export const projects = z
  .array(
    z.object({
      slug: z.string().regex(/^[a-z0-9-]+$/),
      title: z.string(),
      tech: z.array(z.string()),
      demo: z.url().optional(),
      file: z.string().optional(),
      imported: z.boolean().optional(),
      labels: z.array(z.string()).optional(),
      repo: z.string().optional(),
      es: story,
      en: story,
    }),
  )
  .refine(
    (items) => new Set(items.map((item) => item.slug)).size === items.length,
    "Identificador de proyecto duplicado",
  )
  .parse([
    {
      slug: "billiard-management-system",
      title: "Billar y tejo",
      tech: ["React", "TypeScript", "Node.js", "SQLite", "Supabase"],
      demo: "https://club-tejo-patio-bonito.pages.dev/?demo=1",
      file: "server/cash-reconciliation.ts",
      es: [
        "¿Cómo seguir cobrando cuando se corta internet?",
        "La caja guarda cada venta en el computador del local. El administrador puede consultar una copia sincronizada desde el panel remoto.",
        "Un cobro y su anulación pueden dejar el saldo igual. Para detectar cambios desde el último arqueo, la base de datos incrementa una revisión del turno al registrar movimientos.",
        "El panel de demostración muestra la consulta remota. Para evaluar la operación sin red hay que probar la caja local y comparar las revisiones al reconectar.",
      ],
      en: [
        "How can a venue keep taking payments offline?",
        "The till saves each sale on the local computer. Managers can consult a synchronized copy from a remote dashboard.",
        "A charge followed by a reversal can leave the balance unchanged. Database triggers increment a shift revision to track changes since the last cash count.",
        "The demo shows the remote dashboard. Testing offline behavior requires running the local till and comparing revisions after reconnecting.",
      ],
    },
    {
      slug: "vias-buga",
      title: "Vías Buga",
      tech: [
        "React",
        "JavaScript",
        "Vite",
        "PostgreSQL",
        "PostGIS",
        "Supabase",
      ],
      demo: "https://vias-buga.vercel.app/",
      file: "src/servicios/reportes.js",
      es: [
        "¿Qué pasa después de reportar un daño en la vía?",
        "Esta iniciativa ciudadana independiente permite ubicar daños en un mapa de Buga y seguir la evolución de cada reporte.",
        "El mapa y la línea de tiempo muestran dos aspectos del mismo registro. La gestión separa la asignación de cuadrillas del cambio de estado, que se procesa mediante una función de base de datos.",
        "El código permite seguir la actualización y la consulta de avisos. Para mostrar el flujo completo conviene usar datos de ejemplo y proteger las ubicaciones personales.",
      ],
      en: [
        "What happens after someone reports road damage?",
        "This independent civic project lets residents map road damage in Buga and follow each report over time.",
        "The map and timeline present two views of the same record. Crew assignment is separate from status updates, which go through a database function.",
        "The source shows how changes and notifications work. A full walkthrough should use sample data to protect personal locations.",
      ],
    },
    {
      slug: "sj-aurum",
      title: "SJ AURUM",
      tech: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "Wompi"],
      file: "scripts/payments-integration.ts",
      es: [
        "¿Qué ocurre si un pago se confirma dos veces?",
        "Una tienda de joyería necesita coordinar el pedido, la reserva de inventario y la confirmación del proveedor de pagos.",
        "La prueba de integración envía dos aprobaciones simultáneas para el mismo pedido. Después consulta las existencias, la cantidad reservada y el número de movimientos de venta.",
        "El resultado esperado es una sola salida de inventario. El escenario usa un proveedor simulado en una base local.",
      ],
      en: [
        "What if a payment is confirmed twice?",
        "A jewelry store needs to coordinate orders, stock reservations and payment confirmations.",
        "The integration test submits two concurrent approvals for the same order. It then checks remaining stock, reserved quantities and the number of sale records.",
        "The expected outcome is a single inventory deduction. The scenario uses a simulated provider and a local database.",
      ],
    },
    ...imported,
  ]);
export function sourceUrl(item: (typeof projects)[number]) {
  const repo = item.imported ? item.repo : item.slug;
  return repo ? github + "/" + repo : undefined;
}
export const catalog = [
  ["OpenDesk", "opendesk", "JavaScript · Bootstrap"],
  ["Neon Survivor", "neon-survivor", "Canvas · Three.js"],
  ["JS Sweet Whims", "js-sweet-whims", "PHP · SQL"],
  ["School Management System", "school-management-system", "Java"],
  ["Penalty Game", "penalty-game-python", "Python"],
];
export { path } from "./routes";
