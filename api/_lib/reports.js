import { reportsCollection, revisionsCollection } from "./mongodb.js";
import {
  cleanReport,
  fullReport,
  hasContentChanged,
  isIssued,
  issuedSummary,
  publicReport,
  validateReport,
} from "./http.js";

// The random report ID (printed in the QR code) opens the full result.
// A job number only confirms that the certificate was issued.
export async function lookupIssuedReport(rawLookup) {
  const lookup = String(rawLookup || "").trim();
  const collection = await reportsCollection();
  const document = await collection.findOne({
    $or: [{ id: lookup }, { reportNumber: lookup }, { reportNumber: lookup.toUpperCase() }],
  });

  if (!document || !isIssued(document)) return null;
  return document.id === lookup ? fullReport(document) : issuedSummary(document);
}

export async function createReport(body) {
  const report = cleanReport(body);
  const validationError = validateReport(report);
  if (validationError) return { status: 400, error: validationError };

  const now = new Date().toISOString();
  const document = { ...report, createdAt: now, updatedAt: now };
  if (report.status === "issued") document.issuedAt = now;

  const collection = await reportsCollection();
  await collection.insertOne(document);
  return { status: 201, report: publicReport(document) };
}

export async function updateReport(body, id) {
  const collection = await reportsCollection();
  const existing = await collection.findOne({ id });
  if (!existing) return { status: 404, error: "Report not found." };

  const alreadyIssued = isIssued(existing);
  const report = cleanReport({ ...body, id, status: alreadyIssued ? "issued" : body.status });
  const validationError = validateReport(report);
  if (validationError) return { status: 400, error: validationError };

  const now = new Date().toISOString();
  const update = { ...report, updatedAt: now };

  if (alreadyIssued && hasContentChanged(existing, report)) {
    const revisions = await revisionsCollection();
    await revisions.insertOne({
      reportId: id,
      reportNumber: existing.reportNumber,
      replacedAt: now,
      snapshot: publicReport(existing),
    });
    update.amendedAt = now;
  }
  if (!alreadyIssued && report.status === "issued") update.issuedAt = now;

  const result = await collection.findOneAndUpdate(
    { id },
    { $set: update },
    { returnDocument: "after" },
  );
  if (!result) return { status: 404, error: "Report not found." };
  return { status: 200, report: publicReport(result) };
}
