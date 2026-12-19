import test from "node:test";
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { PDFDocument } from "pdf-lib";
import { render } from "../../scripts/fichas.mjs";

test("convertir una ficha sin publicar la prueba", async () => {
  const bytes = await readFile("scripts/plantilla.pdf");
  await assert.rejects(render(bytes, "all"), /nombre/);
  await assert.rejects(render(bytes, "ejemplo"), /Completa/);
  const doc = await PDFDocument.load(bytes);
  const form = doc.getForm();
  for (const [key, text] of Object.entries({
    Proyecto: "Tienda de prueba",
    Categoria: "COMERCIO",
    Tecnologias: "React, Node.js, SQL",
    Pregunta: "¿Cómo consultar pedidos?",
    Contenido_1: "Un cliente necesita revisar los pedidos.",
    Contenido_2: "Organicé los pedidos por fecha.",
    Contenido_3: "Comprobé los resultados con datos de prueba.",
    Direccion_visible: "github.com/johanescobar-dev/tienda-2027",
  }))
    form.getTextField(key).setText(text);
  const filled = await doc.save({ updateFieldAppearances: false });
  const { project, pdf, qr } = await render(filled, "tienda-2027");
  assert.deepEqual(project.tech, ["React", "Node.js", "SQL"]);
  assert.equal(project.repo, "tienda-2027");
  assert.equal(project.es[2], "Organicé los pedidos por fecha.");
  assert.equal(qr.toString("ascii", 1, 4), "PNG");
  assert.equal((await PDFDocument.load(pdf)).getPageCount(), 1);
  if (process.env.EXPORT_SAMPLE === "1")
    await writeFile(".local/tienda-2027.pdf", filled);
});
