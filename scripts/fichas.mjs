import {
  readFile,
  writeFile,
  readdir,
  mkdir,
  stat,
  unlink,
} from "node:fs/promises";
import { PDFDocument, PDFName, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";
import { pathToFileURL } from "node:url";
const template = await readFile(new URL("plantilla.pdf", import.meta.url));
const base =
  process.env.NEXT_PUBLIC_SITE_URL ||
  JSON.parse(
    await readFile(
      new URL("../src/content/origin.json", import.meta.url),
      "utf8",
    ),
  );

export async function render(bytes, slug) {
  if (
    !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ||
    slug.length > 70 ||
    slug === "all"
  )
    throw Error("Usa un nombre como mi-proyecto.pdf");
  const input = await PDFDocument.load(bytes, { updateMetadata: false });
  const form = input.getForm();
  const value = (key) =>
    (form.getTextField(key).getText() || "").replace(/\s+/g, " ").trim();
  const original = await PDFDocument.load(template);
  const defaults = original.getForm();
  for (const k of [
    "Categoria",
    "Proyecto",
    "Tecnologias",
    "Pregunta",
    "Contenido_1",
    "Contenido_2",
    "Contenido_3",
  ]) {
    if (!value(k) || value(k) === defaults.getTextField(k).getText())
      throw Error("Completa " + k + " en la ficha editable");
  }
  const title = value("Proyecto");
  const tech = value("Tecnologias")
    .split(/[,·;|/]/)
    .map((x) => x.trim())
    .filter(Boolean);
  if (!tech.length) throw Error("Faltan tecnologías");
  const es = [
    value("Pregunta"),
    value("Contenido_1"),
    value("Contenido_2"),
    value("Contenido_3"),
  ];
  const repo = value("Direccion_visible")
    .replace(/\s/g, "")
    .replace(/^https?:\/\//, "")
    .replace(/\/$/, "");
  const match = repo.match(/^github\.com\/johanescobar-dev\/([\w.-]+)$/i);
  if (
    repo &&
    repo !== "github.com/johanescobar-dev" &&
    (!match || /^\.+$/.test(match[1]))
  )
    throw Error("Revisa la dirección de GitHub o deja el campo vacío");
  const url = new URL("/es/proyectos/" + slug + "/", base).href;
  const qr = await QRCode.toBuffer(url, {
    scale: 16,
    margin: 4,
    errorCorrectionLevel: "M",
  });
  // Redraw only plain text on the trusted background. Never copy uploaded actions or attachments.
  const page = original.getPage(0);
  page.node.delete(PDFName.of("Annots"));
  original.catalog.delete(PDFName.of("AcroForm"));
  original.setTitle(title + " | Johan Escobar");
  const fonts = await Promise.all(
    [
      StandardFonts.Helvetica,
      StandardFonts.HelveticaBold,
      StandardFonts.Courier,
    ].map((f) => original.embedFont(f)),
  );
  const black = rgb(0.095, 0.1, 0.09),
    red = rgb(0.71, 0.2, 0.067),
    white = rgb(1, 1, 1);
  function draw(
    text,
    x,
    y,
    width,
    start,
    min,
    lines = 1,
    index = 0,
    color = black,
  ) {
    const font = fonts[index];
    for (let size = start; size >= min; size--) {
      const rows = [""];
      for (const word of text.split(" ")) {
        const next = (rows.at(-1) + " " + word).trim();
        if (font.widthOfTextAtSize(next, size) > width) rows.push(word);
        else rows[rows.length - 1] = next;
      }
      if (
        rows.length > lines ||
        rows.some((r) => font.widthOfTextAtSize(r, size) > width)
      )
        continue;
      rows.forEach((row, i) =>
        page.drawText(row, { x, y: y - i * size * 1.22, font, size, color }),
      );
      return;
    }
    throw Error("Acorta el texto que comienza por " + text.slice(0, 28));
  }
  draw(value("Encabezado"), 115, 882, 552, 16, 11, 1, 2);
  draw(value("Categoria"), 44, 812, 457, 17, 12, 1, 2, red);
  draw(title, 44, 731, 458, 64, 24, 1, 1);
  draw(tech.join("  /  "), 44, 678, 624, 16, 11, 1, 2);
  draw(es[0], 44, 618, 630, 26, 15, 1, 1);
  es.slice(1).forEach((s, i) => {
    draw(value("Titulo_" + (i + 1)), 44, 573 - i * 128, 630, 16, 12, 1, 2, red);
    draw(s, 44, 545 - i * 128, 630, 18, 14, 4);
  });
  draw("Escanea el QR para leer el caso", 44, 155, 430, 23, 18, 1, 1, white);
  draw(
    match ? "CÓDIGO FUENTE" : "PORTAFOLIO",
    44,
    113,
    426,
    15,
    12,
    1,
    2,
    rgb(1, 0.6, 0.44),
  );
  draw(
    match ? "github.com/johanescobar-dev/" : "Johan Escobar",
    44,
    80,
    430,
    19,
    12,
    1,
    2,
    white,
  );
  if (match) draw(match[1], 44, 52, 430, 19, 10, 1, 2, white);
  page.drawImage(await original.embedPng(qr), {
    x: 491,
    y: 14,
    width: 185,
    height: 185,
  });
  const pdf = await original.save();
  return {
    qr,
    pdf,
    project: {
      title,
      slug,
      tech,
      es,
      en: es,
      imported: true,
      repo: match?.[1],
      labels: [1, 2, 3].map((i) => value("Titulo_" + i)),
    },
  };
}
async function generate() {
  const output = "public/fichas";
  const projects = [];
  const assets = new Map();
  for (const name of (await readdir("fichas")).sort()) {
    if (!/\.pdf$/i.test(name)) continue;
    console.log("Ficha:", name);
    const file = "fichas/" + name;
    if ((await stat(file)).size > 5000000)
      throw Error("La ficha supera los 5 MB");
    const slug = name.slice(0, -4);
    const { project, qr, pdf } = await render(await readFile(file), slug);
    projects.push(project);
    assets.set(slug + ".png", qr);
    assets.set(slug + ".pdf", pdf);
  }
  await mkdir(output, { recursive: true });
  for (const file of await readdir(output)) {
    if (/^[a-z0-9-]+\.(png|pdf)$/.test(file) && !assets.has(file))
      await unlink(output + "/" + file);
  }
  for (const [name, data] of assets) await writeFile(output + "/" + name, data);
  await writeFile("src/content/imported.json", JSON.stringify(projects) + "\n");
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await generate();
