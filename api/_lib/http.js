import { timingSafeEqual } from "node:crypto";
import { sanitizeRichText, toPlainText } from "./richText.js";

const MAX_FIELD_LENGTH = 6000;
const MAX_TEXT_OVERRIDES = 80;
const TEXT_KEY = /^[a-zA-Z][a-zA-Z0-9]{0,40}$/;
const LEGACY_IMAGE_FIELDS = ["technicalStaffSignature", "authorizerSignature", "stampImage"];
const AMENDMENT_FIELDS = [
  "reportNumber",
  "clientName",
  "sampleType",
  "dateReceived",
  "assayMethod",
  "technicalStaff",
  "authorizer",
  "stampDate",
];

export function applyCors(response) {
  response.setHeader("Access-Control-Allow-Origin", "*");
  response.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  response.setHeader("Vary", "Origin");
  return response;
}

export function sendJson(response, status, body) {
  applyCors(response);
  response.status(status).setHeader("Content-Type", "application/json");
  response.setHeader("Cache-Control", "no-store");
  response.end(JSON.stringify(body));
}

export function isAdmin(request) {
  const expected = process.env.ADMIN_API_KEY;
  const authorization = request.headers.authorization || "";
  const supplied = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";

  if (!expected || !supplied) return false;

  const expectedBuffer = Buffer.from(expected);
  const suppliedBuffer = Buffer.from(supplied);
  return expectedBuffer.length === suppliedBuffer.length
    && timingSafeEqual(expectedBuffer, suppliedBuffer);
}

export function requireAdmin(request, response) {
  if (isAdmin(request)) return true;
  sendJson(response, 401, { error: "Invalid or missing admin access key." });
  return false;
}

export function parseBody(request) {
  if (typeof request.body === "string") return JSON.parse(request.body);
  return request.body || {};
}

function richField(value) {
  return sanitizeRichText(String(value ?? "").slice(0, MAX_FIELD_LENGTH)).trim();
}

function plainField(value) {
  return toPlainText(String(value ?? "").slice(0, MAX_FIELD_LENGTH));
}

function cleanTextOverrides(input) {
  if (!input || typeof input !== "object") return {};
  const entries = Object.entries(input)
    .filter(([key, value]) => TEXT_KEY.test(key) && typeof value === "string")
    .slice(0, MAX_TEXT_OVERRIDES)
    .map(([key, value]) => [key, richField(value)]);
  return Object.fromEntries(entries);
}

function rowHasContent(row) {
  return Boolean(toPlainText(row.sampleId) || toPlainText(row.au) || toPlainText(row.cu));
}

export function cleanReport(input) {
  const status = input.status === "issued" ? "issued" : "draft";
  const rows = Array.isArray(input.results)
    ? input.results.map((row) => ({
      sampleId: richField(row?.sampleId),
      au: richField(row?.au),
      cu: richField(row?.cu),
      unit: "ppm",
    }))
    : [];

  return {
    id: plainField(input.id),
    status,
    reportNumber: plainField(input.reportNumber),
    clientName: richField(input.clientName),
    sampleType: richField(input.sampleType),
    dateReceived: plainField(input.dateReceived),
    assayMethod: richField(input.assayMethod),
    technicalStaff: richField(input.technicalStaff),
    authorizer: richField(input.authorizer),
    stampDate: plainField(input.stampDate),
    disclaimer: richField(input.disclaimer),
    showQr: input.showQr !== false,
    text: cleanTextOverrides(input.text),
    results: status === "issued" ? rows.filter(rowHasContent) : rows,
  };
}

// Drafts only need an identity. Everything a customer relies on is checked at issue time.
export function validateReport(report) {
  if (!report.id) return "Report ID is required.";
  if (!report.reportNumber) return "Job number is required.";
  if (report.results.length > 200) return "A report cannot contain more than 200 samples.";
  if (report.status !== "issued") return null;

  if (!toPlainText(report.clientName)) return "Enter the client name before issuing this certificate.";
  if (!report.results.length) return "Enter at least one sample before issuing this certificate.";
  if (!toPlainText(report.technicalStaff)) return "Enter the technical staff name before issuing this certificate.";
  if (!toPlainText(report.authorizer)) return "Enter the authorizer name before issuing this certificate.";

  for (const [index, row] of report.results.entries()) {
    const sampleId = toPlainText(row.sampleId);
    if (!sampleId) return `Sample ${index + 1} needs a sample ID.`;
    if (!toPlainText(row.au) && !toPlainText(row.cu)) return `Sample ${sampleId} needs an Au or Cu value.`;
  }
  return null;
}

// Reports saved before drafts existed have no status and were already public.
export function isIssued(document) {
  return document.status !== "draft";
}

export function publicReport(document) {
  if (!document) return null;
  const report = { ...document };
  delete report._id;
  for (const field of LEGACY_IMAGE_FIELDS) delete report[field];
  return report;
}

export function fullReport(document) {
  return { ...publicReport(document), access: "full" };
}

// A job number is guessable, so looking one up only confirms that it was issued.
export function issuedSummary(document) {
  return {
    access: "summary",
    reportNumber: document.reportNumber,
    sampleType: toPlainText(document.sampleType),
    dateReceived: document.dateReceived,
    sampleCount: Array.isArray(document.results) ? document.results.length : 0,
    issuedAt: document.issuedAt || document.createdAt || null,
    amendedAt: document.amendedAt || null,
  };
}

// Only changes to what the certificate states count as amendments, not bold or colour.
export function hasContentChanged(previous, next) {
  const fieldChanged = AMENDMENT_FIELDS.some(
    (field) => toPlainText(previous[field]) !== toPlainText(next[field]),
  );
  if (fieldChanged) return true;

  const previousRows = previous.results || [];
  const nextRows = next.results || [];
  if (previousRows.length !== nextRows.length) return true;
  return previousRows.some((row, index) => (
    ["sampleId", "au", "cu"].some((key) => toPlainText(row[key]) !== toPlainText(nextRows[index][key]))
  ));
}

export function handleApiError(response, error) {
  console.error(error);
  if (error?.code === 11000) {
    return sendJson(response, 409, { error: "That job number is already used by another report. Change it and try again." });
  }
  return sendJson(response, 500, { error: "The report service is temporarily unavailable." });
}
