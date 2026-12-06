const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;
const SCALE = 300 / 96;
const JPEG_QUALITY = 0.93;
// Browsers write the Latin range as U+0000-00FF or as U+0-FF.
const LATIN_RANGE = /U\+0+-0*FF\b/i;
const CERTIFICATE_FONTS = new Set(["Carlito", "Abril Fatface"]);
const XHTML = "http://www.w3.org/1999/xhtml";

function fileToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

async function fetchAsDataUrl(url, base) {
  const response = await fetch(new URL(url, base));
  if (!response.ok) throw new Error(`Could not load ${url}`);
  return fileToDataUrl(await response.blob());
}

async function embedFontFace(rule, base) {
  const source = rule.cssText.match(/url\("?([^")]+\.woff2[^")]*)"?\)/);
  if (!source) return "";
  const data = await fetchAsDataUrl(source[1], base);
  return rule.cssText.replace(/src:[^;]+;/, `src: url("${data}") format("woff2");`);
}

let pdfLibrary = null;

// pdf-lib is a separate file, so the public website does not carry it. Each
// deployment gives that file a new name, so a page that offers a PDF loads it as
// soon as it opens: left open across a deployment, it can still make the PDF.
export function loadPdfLibrary() {
  pdfLibrary ??= import("pdf-lib").catch((error) => {
    pdfLibrary = null;
    throw Object.assign(new Error("The PDF library could not be loaded.", { cause: error }), {
      code: "pdf-library-unavailable",
    });
  });
  return pdfLibrary;
}

export function pdfErrorMessage(error) {
  return error?.code === "pdf-library-unavailable"
    ? "The website was updated after this page was opened. Reload the page, then download the PDF again."
    : "The PDF could not be created. Use Print and choose Save as PDF instead.";
}

// Web fonts do not load inside the captured image, so the certificate's own fonts
// are embedded. Certificates are in Latin script, so other subsets are left out.
function isCertificateFont(rule) {
  const family = rule.style.getPropertyValue("font-family").replace(/["']/g, "").trim();
  return CERTIFICATE_FONTS.has(family) && LATIN_RANGE.test(rule.style.getPropertyValue("unicode-range"));
}

// The page's own style rules, so the capture lays out exactly like the screen.
async function collectStyles() {
  const styles = [];

  for (const sheet of document.styleSheets) {
    let rules;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }

    const base = sheet.href || document.baseURI;
    for (const rule of rules) {
      if (rule instanceof CSSStyleRule) {
        styles.push(rule.cssText);
      } else if (rule instanceof CSSFontFaceRule && isCertificateFont(rule)) {
        styles.push(await embedFontFace(rule, base));
      }
    }
  }

  return styles.join("\n").replace(/&/g, "&amp;").replace(/</g, "&lt;");
}

async function embedImages(sheet, cache) {
  await Promise.all([...sheet.querySelectorAll("img")].map(async (image) => {
    const source = image.getAttribute("src");
    if (!cache.has(source)) cache.set(source, await fetchAsDataUrl(source, document.baseURI));
    image.setAttribute("src", cache.get(source));
  }));
}

async function renderSheet(sheet, styles, imageCache) {
  const width = sheet.offsetWidth;
  const height = sheet.offsetHeight;
  const copy = sheet.cloneNode(true);
  await embedImages(copy, imageCache);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width * SCALE}" height="${height * SCALE}" viewBox="0 0 ${width} ${height}">`
    + `<foreignObject x="0" y="0" width="${width}" height="${height}"><style xmlns="${XHTML}">${styles}</style>`
    + `${new XMLSerializer().serializeToString(copy)}</foreignObject></svg>`;

  const picture = new Image();
  picture.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await picture.decode();

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * SCALE);
  canvas.height = Math.round(height * SCALE);
  const context = canvas.getContext("2d");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", JPEG_QUALITY);
}

export async function downloadCertificatePdf(fileName) {
  const { PDFDocument } = await loadPdfLibrary();
  await document.fonts.ready;

  const sheets = [...document.querySelectorAll(".rd-print-root .rd-sheet")];
  const styles = await collectStyles();
  const imageCache = new Map();
  const pdf = await PDFDocument.create();
  pdf.setTitle(fileName);
  pdf.setCreator("Genesis Geochemical Laboratory");

  for (const sheet of sheets) {
    const image = await pdf.embedJpg(await renderSheet(sheet, styles, imageCache));
    pdf.addPage([A4_WIDTH, A4_HEIGHT]).drawImage(image, { x: 0, y: 0, width: A4_WIDTH, height: A4_HEIGHT });
  }

  const url = URL.createObjectURL(new Blob([await pdf.save()], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${fileName}.pdf`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export function waitForLayout() {
  return document.fonts.ready.then(() => new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  }));
}
