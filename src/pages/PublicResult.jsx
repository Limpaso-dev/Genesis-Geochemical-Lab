import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toPlainText } from "../../api/_lib/richText.js";
import { formatDate } from "../utils/reportStore";
import { fetchPublicReport } from "../utils/reportApi";
import logo from "../assets/genesis-logo.jpeg";

function amendedOn(report) {
  return report.amendedAt ? formatDate(report.amendedAt.slice(0, 10)) : "";
}

function IssuedSummary({ report }) {
  return (
    <>
      <div className="verified-banner">
        <span>✓</span>
        <div><strong>This job number was issued by Genesis</strong><small>Job {report.reportNumber} is a genuine laboratory record.</small></div>
      </div>
      <section className="public-report-meta">
        <div><span>Job number</span><strong>{report.reportNumber}</strong></div>
        <div><span>Date received</span><strong>{formatDate(report.dateReceived) || "—"}</strong></div>
        <div><span>Sample type</span><strong>{report.sampleType || "—"}</strong></div>
        <div><span>Samples</span><strong>{report.sampleCount}</strong></div>
      </section>
      <div className="public-results">
        <p>To protect client confidentiality, full results are shown only through the QR code printed on the certificate.</p>
        {amendedOn(report) && <p><strong>Last amended:</strong> {amendedOn(report)}</p>}
      </div>
    </>
  );
}

function FullResult({ report, id }) {
  return (
    <>
      <div className="verified-banner">
        <span>✓</span>
        <div><strong>This report is verified</strong><small>Live database record for {report.reportNumber}.</small></div>
      </div>
      <section className="public-report-meta">
        <div><span>Client</span><strong>{toPlainText(report.clientName) || "—"}</strong></div>
        <div><span>Sample type</span><strong>{toPlainText(report.sampleType) || "—"}</strong></div>
        <div><span>Job number</span><strong>{report.reportNumber}</strong></div>
        <div><span>Date received</span><strong>{formatDate(report.dateReceived) || "—"}</strong></div>
      </section>
      <div className="public-results">
        <h2>Analytical results</h2>
        <div className="public-table-wrap">
          <table>
            <thead><tr><th>Sample ID</th><th>Au</th><th>Cu</th><th>Unit</th></tr></thead>
            <tbody>
              {report.results.map((row, index) => (
                <tr key={index}>
                  <td>{toPlainText(row.sampleId) || "—"}</td>
                  <td>{toPlainText(row.au) || "—"}</td>
                  <td>{toPlainText(row.cu) || "—"}</td>
                  <td>{row.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p><strong>Assay method:</strong> {toPlainText(report.assayMethod) || "—"}</p>
        {amendedOn(report) && <p><strong>Last amended:</strong> {amendedOn(report)}</p>}
        <p><Link to={`/results/${encodeURIComponent(id)}/pdf`} className="public-certificate-link">View the full certificate</Link></p>
      </div>
    </>
  );
}

export default function PublicResult() {
  const { id } = useParams();
  const [resultState, setResultState] = useState({
    id,
    status: "loading",
    report: null,
    error: "",
  });

  useEffect(() => {
    let cancelled = false;

    fetchPublicReport(id)
      .then((result) => {
        if (!cancelled) {
          setResultState({ id, status: "ready", report: result, error: "" });
        }
      })
      .catch((loadError) => {
        if (!cancelled) {
          setResultState({ id, status: "error", report: null, error: loadError.message });
        }
      });

    return () => { cancelled = true; };
  }, [id]);

  const loading = resultState.id !== id || resultState.status === "loading";
  const report = resultState.id === id ? resultState.report : null;
  const error = resultState.id === id ? resultState.error : "";

  if (loading) {
    return (
      <main className="verification-page">
        <div className="verification-card empty">
          <img src={logo} alt="Genesis Geochemical Laboratory" />
          <h1>Loading report…</h1>
          <p>Checking the Genesis laboratory database.</p>
        </div>
      </main>
    );
  }

  if (!report) {
    return (
      <main className="verification-page">
        <div className="verification-card empty">
          <img src={logo} alt="Genesis Geochemical Laboratory" />
          <h1>Report not found</h1>
          <p>{error || "The verification link is invalid or the report is unavailable."}</p>
          <Link to="/verify">Search for a report</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="verification-page">
      <div className="verification-card">
        <header className="verification-header">
          <img src={logo} alt="Genesis Geochemical Laboratory" />
          <div><span>GENESIS GEOCHEMICAL LABORATORY</span><small>Digital report verification</small></div>
        </header>
        {report.access === "summary" ? <IssuedSummary report={report} /> : <FullResult report={report} id={id} />}
        <footer>This report was issued by Genesis Geochemical Laboratory, Kehancha.</footer>
      </div>
    </main>
  );
}
