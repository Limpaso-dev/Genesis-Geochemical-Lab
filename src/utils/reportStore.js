import { toPlainText } from "../../api/_lib/richText.js";

const LEGACY_DISCLAIMER = "This result portrays ONLY to the sample brought for analysis to the laboratory. It should NOT be compared to any sample, not even from the same source.";

export const DEFAULT_DISCLAIMER = "<i><b>Disclaimer:</b> This result pertains <b>ONLY</b> to the sample brought for analysis to the laboratory. It should <b>NOT</b> be compared to any sample, not even from the same source.</i>";

const ASSAY_DEFAULT = "AQUA REGIA";
const ASSAY_SOLUTION = "AAS FINISH";
const MAX_ROWS = 200;

// Every printed label can be changed on the certificate; these are the starting words.
export const DEFAULT_TEXT = {
  labName: "GENESIS GEOCHEMICAL LABORATORY",
  labLocation: "LOCATION: KEHANCHA, KEHANCHA-MIGORI ROAD",
  labBox: "P.O BOX 110-40413, KEHANCHA",
  labWebsite: "www.genesisgeochemical.com",
  clientLabel: "Client Name",
  jobLabel: "Job Number",
  samplesLabel: "No. of Samples",
  typeLabel: "Type of sample",
  receivedLabel: "Date Received",
  assayLabel: "Assay Method",
  snoHead: "S/NO",
  sampleHead: "Sample ID",
  auHead: "AU ppm",
  cuHead: "Cu ppm",
  methodTitle: "ANALYTICAL METHOD AND TOLERANCE LIMIT",
  methodHead2: "Sample Type",
  methodHead3: "Analysis Method",
  methodHead4: "Tolerance Limit",
  methodA1: "A",
  methodA2: "Soil, Core, Rock",
  methodA3: "Aqua regia digest, AAS Finish",
  methodA4: "<i>Au</i> ± 0.5<i>ppm</i>",
  methodB1: "B",
  methodB2: "Carbon",
  methodB3: "Aqua regia digest, AAS Finish",
  methodB4: "<i>Au</i> ± 25<i>ppm</i>",
  methodC1: "C",
  methodC2: "Solution",
  methodC3: "AAS Finish",
  methodC4: "<i>Au</i> ± 0.1<i>ppm</i>",
  technicalLine: "Technical staff……………………….",
  technicalSignature: "Signature…………………...",
  authorizerLine: "Authorizer………………………",
  authorizerSignature: "Signature………………………",
  stampLine1: "GENESIS",
  stampLine2: "GEOCHEMICAL LABORATORY",
  stampAddress: "P.O BOX 110-40413, KEHANCHA",
  stampPhone: "PHONE: 0119993392",
};

// A signature only prints above the name of the person it belongs to.
const SIGNATURES = {
  "FRED MEJA": "/fred-meja-signature-bold.png",
  "VITALIS JUSTUS": "/vitalis-justus-signature-bold.png",
};

function pad(value) {
  return String(value).padStart(2, "0");
}

function todayIso() {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function isIsoDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value || "") && !Number.isNaN(new Date(`${value}T00:00:00`).getTime());
}

export function formatDate(value) {
  if (!isIsoDate(value)) return value || "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

export function formatStampDate(value) {
  if (!isIsoDate(value)) return value || "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`)).toUpperCase();
}

export function signatureFor(name) {
  return SIGNATURES[toPlainText(name).toUpperCase()] || null;
}

export function textOf(report, key) {
  return report.text?.[key] ?? DEFAULT_TEXT[key] ?? "";
}

function blankRow() {
  return { sampleId: "", au: "", cu: "", unit: "ppm" };
}

export function nextJobNumber(reports = []) {
  const highest = reports.reduce((max, item) => {
    const match = /^GEN\.LAB-(\d{1,6})$/.exec(item.reportNumber || "");
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `GEN.LAB-${highest + 1}`;
}

export function newReport(reports = []) {
  return {
    id: crypto.randomUUID(),
    reportNumber: nextJobNumber(reports),
    clientName: "",
    sampleType: "",
    dateReceived: todayIso(),
    assayMethod: ASSAY_DEFAULT,
    technicalStaff: "FRED MEJA",
    authorizer: "VITALIS JUSTUS",
    stampDate: formatStampDate(todayIso()),
    disclaimer: DEFAULT_DISCLAIMER,
    showQr: true,
    text: {},
    results: Array.from({ length: 5 }, blankRow),
  };
}

export function normalizeReport(report) {
  const disclaimer = report.disclaimer || report.remarks;
  return {
    ...report,
    assayMethod: report.assayMethod || report.method || ASSAY_DEFAULT,
    disclaimer: !disclaimer || disclaimer === LEGACY_DISCLAIMER ? DEFAULT_DISCLAIMER : disclaimer,
    authorizer: report.authorizer || report.approvedBy || "",
    technicalStaff: report.technicalStaff || "",
    showQr: report.showQr !== false,
    text: report.text || {},
    results: report.results?.length ? report.results : [blankRow()],
  };
}

function suggestedAssay(sampleType) {
  return /solution/i.test(toPlainText(sampleType)) ? ASSAY_SOLUTION : ASSAY_DEFAULT;
}

export function applyField(report, path, value) {
  const rowMatch = /^results\.(\d+)\.(\w+)$/.exec(path);
  if (rowMatch) {
    const rowIndex = Number(rowMatch[1]);
    return {
      ...report,
      results: report.results.map((row, index) => (
        index === rowIndex ? { ...row, [rowMatch[2]]: value } : row
      )),
    };
  }

  if (path.startsWith("text.")) {
    return { ...report, text: { ...report.text, [path.slice(5)]: value } };
  }

  const next = { ...report, [path]: value };
  if (path === "sampleType") {
    const currentAssay = toPlainText(report.assayMethod);
    if (!currentAssay || currentAssay === ASSAY_DEFAULT || currentAssay === ASSAY_SOLUTION) {
      next.assayMethod = suggestedAssay(value);
    }
  }
  return next;
}

export function insertRow(report, atIndex) {
  if (report.results.length >= MAX_ROWS) return report;
  const results = [...report.results];
  results.splice(atIndex, 0, blankRow());
  return { ...report, results };
}

export function removeRow(report, atIndex) {
  if (report.results.length === 1) {
    return { ...report, results: [blankRow()] };
  }
  return { ...report, results: report.results.filter((_, index) => index !== atIndex) };
}

const TABLE_COLUMNS = ["sampleId", "au", "cu"];

// Pasting cells copied from Excel fills the table, adding rows as needed.
export function pasteCells(report, startRow, startColumn, cells) {
  const results = report.results.map((row) => ({ ...row }));
  const firstColumn = TABLE_COLUMNS.indexOf(startColumn);

  cells.slice(0, MAX_ROWS - startRow).forEach((cellRow, rowOffset) => {
    const rowIndex = startRow + rowOffset;
    if (!results[rowIndex]) results[rowIndex] = blankRow();
    cellRow.forEach((cell, columnOffset) => {
      const column = TABLE_COLUMNS[firstColumn + columnOffset];
      if (column) {
        results[rowIndex][column] = cell.trim().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      }
    });
  });

  return { ...report, results };
}

export function pdfTitle(report) {
  const clean = (value) => toPlainText(value).replace(/[<>:"/\\|?*]+/g, "").replace(/\s+/g, " ");
  const client = clean(report.clientName) || "Genesis Lab Report";
  const number = clean(report.reportNumber);
  return number ? `${client} - ${number}` : client;
}
