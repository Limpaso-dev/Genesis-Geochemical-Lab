import { reportsCollection } from "../_lib/mongodb.js";
import {
  applyCors,
  handleApiError,
  parseBody,
  publicReport,
  requireAdmin,
  sendJson,
} from "../_lib/http.js";
import { createReport, lookupIssuedReport, updateReport } from "../_lib/reports.js";

const LIST_FIELDS = { _id: 0, id: 1, reportNumber: 1, clientName: 1, status: 1, updatedAt: 1 };

function sendResult(response, result) {
  if (result.error) return sendJson(response, result.status, { error: result.error });
  return sendJson(response, result.status, { report: result.report });
}

export default async function handler(request, response) {
  if (request.method === "OPTIONS") {
    applyCors(response);
    return response.status(204).end();
  }

  if (request.method === "GET" && request.query.lookup) {
    const lookup = String(request.query.lookup).trim();
    if (!lookup) return sendJson(response, 400, { error: "Report ID or job number is required." });

    try {
      const report = await lookupIssuedReport(lookup);
      if (!report) return sendJson(response, 404, { error: "Report not found." });
      return sendJson(response, 200, { report });
    } catch (error) {
      return handleApiError(response, error);
    }
  }

  if (!requireAdmin(request, response)) return;

  try {
    const collection = await reportsCollection();

    if (request.method === "GET") {
      if (request.query.edit) {
        const document = await collection.findOne({ id: String(request.query.edit) });
        if (!document) return sendJson(response, 404, { error: "Report not found." });
        return sendJson(response, 200, { report: publicReport(document) });
      }

      const reports = await collection.find({}, { projection: LIST_FIELDS })
        .sort({ updatedAt: -1 })
        .limit(5000)
        .toArray();
      return sendJson(response, 200, { reports });
    }

    if (request.method === "POST") {
      const body = parseBody(request);
      if (body?._action === "delete") {
        const id = String(body.id || "").trim();
        if (!id) return sendJson(response, 400, { error: "Report ID is required." });
        const result = await collection.deleteOne({ id });
        if (!result.deletedCount) return sendJson(response, 404, { error: "Report not found." });
        return sendJson(response, 200, { deleted: true });
      }

      if (body?._action === "update") {
        const id = String(body.id || "").trim();
        if (!id) return sendJson(response, 400, { error: "Report ID is required." });
        return sendResult(response, await updateReport(body, id));
      }

      return sendResult(response, await createReport(body));
    }

    response.setHeader("Allow", "GET, POST");
    return sendJson(response, 405, { error: "Method not allowed." });
  } catch (error) {
    return handleApiError(response, error);
  }
}
