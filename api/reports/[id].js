import { applyCors, handleApiError, sendJson } from "../_lib/http.js";
import { lookupIssuedReport } from "../_lib/reports.js";

export default async function handler(request, response) {
  if (request.method === "OPTIONS") {
    applyCors(response);
    return response.status(204).end();
  }

  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return sendJson(response, 405, { error: "Method not allowed." });
  }

  const lookup = String(request.query.id || "").trim();
  if (!lookup) return sendJson(response, 400, { error: "Report ID is required." });

  try {
    const report = await lookupIssuedReport(lookup);
    if (!report) return sendJson(response, 404, { error: "Report not found." });
    return sendJson(response, 200, { report });
  } catch (error) {
    return handleApiError(response, error);
  }
}
