import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ReportDocument from "../components/ReportDocument";
import { fetchPublicReport } from "../utils/reportApi";
import { normalizeReport, pdfTitle } from "../utils/reportStore";
import { downloadCertificatePdf, loadPdfLibrary, pdfErrorMessage, waitForLayout } from "../utils/reportPdf";
import logo from "../assets/genesis-logo.jpeg";

export default function ReportPdf() {
  const { id } = useParams();
  const [downloading, setDownloading] = useState(false);
  const [state, setState] = useState({
    id,
    status: "loading",
    report: null,
    error: "",
  });

  useEffect(() => {
    let cancelled = false;

    fetchPublicReport(id)
      .then((report) => {
        if (!cancelled) setState({ id, status: "ready", report, error: "" });
      })
      .catch((loadError) => {
        if (!cancelled) setState({ id, status: "error", report: null, error: loadError.message });
      });

    return () => { cancelled = true; };
  }, [id]);

  // Ready before a later deployment can rename it; see loadPdfLibrary.
  useEffect(() => {
    loadPdfLibrary().catch(() => {});
  }, []);

  const loading = state.id !== id || state.status === "loading";
  const report = state.id === id ? state.report : null;
  const error = state.id === id ? state.error : "";
  const summaryOnly = report?.access === "summary";

  if (loading) {
    return (
      <main className="pdf-public-shell">
        <div className="verification-card empty">
          <img src={logo} alt="Genesis Geochemical Laboratory" />
          <h1>Loading certificate...</h1>
          <p>Checking the Genesis laboratory database.</p>
        </div>
      </main>
    );
  }

  if (!report || summaryOnly) {
    return (
      <main className="pdf-public-shell">
        <div className="verification-card empty">
          <img src={logo} alt="Genesis Geochemical Laboratory" />
          <h1>{summaryOnly ? "Certificate protected" : "Certificate not found"}</h1>
          <p>
            {summaryOnly
              ? "The full certificate opens only from the QR code printed on it."
              : error || "The certificate link is invalid or the report is unavailable."}
          </p>
          <Link to={summaryOnly ? `/results/${encodeURIComponent(id)}` : "/verify"}>
            {summaryOnly ? "Check this job number" : "Search for a report"}
          </Link>
        </div>
      </main>
    );
  }

  const certificate = normalizeReport(report);

  async function download() {
    setDownloading(true);
    try {
      await waitForLayout();
      await downloadCertificatePdf(pdfTitle(certificate));
    } catch (downloadError) {
      console.error(downloadError);
      window.alert(pdfErrorMessage(downloadError));
    } finally {
      setDownloading(false);
    }
  }

  return (
    <main className="pdf-public-shell">
      <div className="pdf-toolbar">
        <Link to={`/results/${encodeURIComponent(id)}`}>Verification summary</Link>
        <button type="button" className="pdf-secondary" onClick={() => window.print()}>Print</button>
        <button type="button" onClick={download} disabled={downloading}>
          {downloading ? "Creating PDF…" : "Download PDF"}
        </button>
      </div>
      <div className="pdf-page-wrap">
        <ReportDocument report={certificate} />
      </div>
    </main>
  );
}
