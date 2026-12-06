import { useEffect, useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import ReportDocument from "../components/ReportDocument";
import ReportRibbon from "../components/ReportRibbon";
import useHistoryState from "../hooks/useHistoryState";
import { toPlainText } from "../../api/_lib/richText.js";
import {
  applyField,
  insertRow,
  newReport,
  normalizeReport,
  pasteCells,
  pdfTitle,
  removeRow,
} from "../utils/reportStore";
import {
  clearAdminKey,
  createReport,
  deleteReport,
  fetchReportForEdit,
  getStoredAdminKey,
  listReports,
  storeAdminKey,
  updateReport,
} from "../utils/reportApi";
import { focusField, focusNeighbourField } from "../utils/editorCommands";
import { downloadCertificatePdf, loadPdfLibrary, pdfErrorMessage, waitForLayout } from "../utils/reportPdf";
import logo from "../assets/genesis-logo.jpeg";

const ROW_FIELD = /^results\.(\d+)\.(\w+)$/;
const ZOOM_STEP = 0.1;
const MIN_ZOOM = 0.4;
const MAX_ZOOM = 2;
const DISCARD_PROMPT = "Discard the unsaved changes to this report?";

function splitStatus(document) {
  const { status, ...content } = document;
  return { status: status === "draft" ? "draft" : "issued", content };
}

function listEntry(saved, status) {
  return {
    id: saved.id,
    reportNumber: saved.reportNumber,
    clientName: saved.clientName,
    status,
    updatedAt: saved.updatedAt,
  };
}

export default function AdminReports() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialEditId = useRef(searchParams.get("edit"));
  const history = useHistoryState(newReport);
  const report = history.present;
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(history.present));
  const [status, setStatus] = useState("draft");
  const [reports, setReports] = useState([]);
  const [query, setQuery] = useState("");
  const [adminKey, setAdminKey] = useState(getStoredAdminKey);
  const [keyInput, setKeyInput] = useState(getStoredAdminKey);
  const [authenticated, setAuthenticated] = useState(false);
  const [loginAttempt, setLoginAttempt] = useState(0);
  const [loading, setLoading] = useState(Boolean(getStoredAdminKey()));
  const [working, setWorking] = useState("");
  const [error, setError] = useState("");
  const [zoom, setZoom] = useState("fit");
  const [pageCount, setPageCount] = useState(1);

  const activeField = useRef(null);
  const focusRequest = useRef(null);
  const latestReport = useRef(report);
  const shortcuts = useRef(null);

  const dirty = JSON.stringify(report) !== savedSnapshot;
  const busy = loading || Boolean(working);

  function openDocument(document) {
    const { status: nextStatus, content } = splitStatus(normalizeReport(document));
    history.reset(content);
    setSavedSnapshot(JSON.stringify(content));
    setStatus(nextStatus);
  }

  function startBlankDocument(items) {
    const fresh = newReport(items);
    history.reset(fresh);
    setSavedSnapshot(JSON.stringify(fresh));
    setStatus("draft");
  }

  // Runs once per sign-in, so saving a report never reloads what is being typed.
  useEffect(() => {
    if (!adminKey) return undefined;

    let cancelled = false;
    setLoading(true);
    setError("");

    (async () => {
      try {
        const items = await listReports(adminKey);
        if (cancelled) return;
        setReports(items);

        const wanted = initialEditId.current;
        if (wanted && items.some((item) => item.id === wanted)) {
          const document = await fetchReportForEdit(wanted, adminKey);
          if (cancelled) return;
          openDocument(document);
        } else {
          startBlankDocument(items);
        }
        setAuthenticated(true);
      } catch (loadError) {
        if (cancelled) return;
        if (loadError.status === 401) {
          clearAdminKey();
          setAdminKey("");
        }
        setAuthenticated(false);
        setError(loadError.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new sign-in should reload the list
  }, [adminKey, loginAttempt]);

  useEffect(() => {
    latestReport.current = report;
  }, [report]);

  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (event) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // Saving a draft keeps work in progress. Printing or downloading issues the certificate.
  async function persist({ issue = false } = {}) {
    const submitted = JSON.stringify(report);
    const nextStatus = issue || status === "issued" ? "issued" : "draft";
    setWorking("Saving…");
    setError("");

    try {
      const exists = reports.some((item) => item.id === report.id);
      const payload = { ...report, status: nextStatus };
      const response = exists
        ? await updateReport(payload, adminKey)
        : await createReport(payload, adminKey);
      const { status: savedStatus, content } = splitStatus(normalizeReport(response));

      if (JSON.stringify(latestReport.current) === submitted) {
        history.replace(content);
        setSavedSnapshot(JSON.stringify(content));
      } else {
        setSavedSnapshot(submitted);
      }
      setStatus(savedStatus);
      setReports((current) => [listEntry(content, savedStatus), ...current.filter((item) => item.id !== content.id)]);
      navigate(`/admin/reports?edit=${content.id}`, { replace: true });
      return content;
    } catch (saveError) {
      setError(saveError.message);
      return null;
    } finally {
      setWorking("");
    }
  }

  // Nothing leaves the lab unless it was saved and passed the issue checks.
  async function printCertificate() {
    const saved = await persist({ issue: true });
    if (!saved) return;

    await waitForLayout();
    const previousTitle = document.title;
    document.title = pdfTitle(saved);
    const restoreTitle = () => {
      document.title = previousTitle;
      window.removeEventListener("afterprint", restoreTitle);
    };
    window.addEventListener("afterprint", restoreTitle);
    window.print();
  }

  async function downloadPdf() {
    const saved = await persist({ issue: true });
    if (!saved) return;

    setWorking("Creating PDF…");
    try {
      await waitForLayout();
      await downloadCertificatePdf(pdfTitle(saved));
    } catch (pdfError) {
      console.error(pdfError);
      setError(pdfErrorMessage(pdfError));
    } finally {
      setWorking("");
    }
  }

  useEffect(() => {
    shortcuts.current = { save: persist, print: printCertificate, undo: history.undo, redo: history.redo };
  });

  useEffect(() => {
    if (!authenticated) return undefined;

    const onKeyDown = (event) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
      const key = event.key.toLowerCase();
      const actions = {
        s: () => shortcuts.current.save(),
        p: () => shortcuts.current.print(),
        z: () => (event.shiftKey ? shortcuts.current.redo() : shortcuts.current.undo()),
        y: () => shortcuts.current.redo(),
      };
      if (actions[key]) {
        event.preventDefault();
        actions[key]();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [authenticated]);

  // Ready before a later deployment can rename it; see loadPdfLibrary.
  useEffect(() => {
    if (authenticated) loadPdfLibrary().catch(() => {});
  }, [authenticated]);

  function activeRowIndex() {
    const match = ROW_FIELD.exec(activeField.current || "");
    return match ? Number(match[1]) : null;
  }

  function addRowAfter(index, column = "sampleId") {
    focusRequest.current = `results.${index + 1}.${column}`;
    history.set((current) => insertRow(current, index + 1));
  }

  function handleAddRow() {
    addRowAfter(activeRowIndex() ?? report.results.length - 1);
  }

  function removeRowAt(index) {
    const remaining = report.results.length - 1;
    focusRequest.current = `results.${Math.min(index, Math.max(remaining - 1, 0))}.sampleId`;
    history.set((current) => removeRow(current, index));
  }

  function handleDeleteRow() {
    removeRowAt(activeRowIndex() ?? report.results.length - 1);
  }

  function handleFieldKeyDown(event, path, multiline) {
    const match = ROW_FIELD.exec(path);
    const rowCount = report.results.length;

    if (event.key === "Enter" && !multiline) {
      event.preventDefault();
      if (!match) {
        focusNeighbourField(event.currentTarget, 1);
      } else if (Number(match[1]) === rowCount - 1) {
        addRowAfter(rowCount - 1, match[2]);
      } else {
        focusField(`results.${Number(match[1]) + 1}.${match[2]}`);
      }
      return;
    }

    if (!match) return;
    const row = Number(match[1]);

    if (event.key === "Tab" && !event.shiftKey && match[2] === "cu" && row === rowCount - 1) {
      event.preventDefault();
      addRowAfter(row);
    } else if (event.key === "ArrowDown" && row < rowCount - 1) {
      event.preventDefault();
      focusField(`results.${row + 1}.${match[2]}`);
    } else if (event.key === "ArrowUp" && row > 0) {
      event.preventDefault();
      focusField(`results.${row - 1}.${match[2]}`);
    }
  }

  function handlePasteText(path, text) {
    const match = ROW_FIELD.exec(path);
    const trimmed = text.replace(/\r/g, "").replace(/\n+$/, "");
    if (!match || !/[\t\n]/.test(trimmed)) return false;

    const cells = trimmed.split("\n").map((line) => line.split("\t"));
    history.set((current) => pasteCells(current, Number(match[1]), match[2], cells));
    return true;
  }

  const editor = {
    onField: (path, value) => history.set((current) => applyField(current, path, value), { mergeKey: path }),
    onFocus: (path) => { activeField.current = path; },
    onKeyDown: handleFieldKeyDown,
    onPasteText: handlePasteText,
    onInsertRow: (index) => addRowAfter(index),
    onRemoveRow: removeRowAt,
    takeFocusRequest: () => {
      const path = focusRequest.current;
      focusRequest.current = null;
      return path;
    },
  };

  function confirmDiscard() {
    return !dirty || window.confirm(DISCARD_PROMPT);
  }

  function startNew() {
    if (!confirmDiscard()) return;
    startBlankDocument(reports);
    setError("");
    navigate("/admin/reports", { replace: true });
  }

  async function openReport(item) {
    if (item.id === report.id || !confirmDiscard()) return;
    setWorking("Opening…");
    setError("");
    try {
      openDocument(await fetchReportForEdit(item.id, adminKey));
      navigate(`/admin/reports?edit=${item.id}`);
    } catch (openError) {
      setError(openError.message);
    } finally {
      setWorking("");
    }
  }

  async function deleteSavedReport(item) {
    const label = item.reportNumber || toPlainText(item.clientName) || "this report";
    if (!window.confirm(`Delete ${label}? This cannot be undone.`)) return;

    setWorking("Deleting…");
    setError("");
    try {
      await deleteReport(item.id, adminKey);
      const remaining = reports.filter((reportItem) => reportItem.id !== item.id);
      setReports(remaining);
      if (item.id === report.id) {
        startBlankDocument(remaining);
        navigate("/admin/reports", { replace: true });
      }
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setWorking("");
    }
  }

  function handleLogin(event) {
    event.preventDefault();
    const value = keyInput.trim();
    if (!value) return;
    storeAdminKey(value);
    setAdminKey(value);
    setLoginAttempt((attempt) => attempt + 1);
  }

  function handleLogout() {
    if (!confirmDiscard()) return;
    clearAdminKey();
    setAdminKey("");
    setKeyInput("");
    setAuthenticated(false);
    setReports([]);
    setError("");
  }

  function changeZoom(direction) {
    setZoom((current) => {
      const base = current === "fit" ? 1 : current;
      return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round((base + direction * ZOOM_STEP) * 10) / 10));
    });
  }

  if (!authenticated) {
    return (
      <div className="admin-shell">
        <header className="admin-topbar">
          <Link to="/" className="admin-brand"><img src={logo} alt="" /><span>Genesis Lab</span></Link>
          <div><Link to="/">View website</Link></div>
        </header>
        <main className="admin-login-page">
          <form className="admin-login-card" onSubmit={handleLogin}>
            <img src={logo} alt="Genesis Geochemical Laboratory" />
            <span>SECURE ADMIN</span>
            <h1>Laboratory report access</h1>
            <p>Enter the admin access key configured for this deployment.</p>
            <label>Admin access key
              <input type="password" value={keyInput} onChange={(event) => setKeyInput(event.target.value)} autoFocus />
            </label>
            {error && <p className="admin-error">{error}</p>}
            <button disabled={loading}>{loading ? "Connecting…" : "Open report editor"}</button>
          </form>
        </main>
      </div>
    );
  }

  const search = query.trim().toLowerCase();
  const visibleReports = search
    ? reports.filter((item) => `${toPlainText(item.clientName)} ${item.reportNumber}`.toLowerCase().includes(search))
    : reports;
  const documentName = toPlainText(report.clientName) || "New report";
  const saveState = working || (dirty ? "Unsaved changes" : reports.some((item) => item.id === report.id) ? "Saved" : "Not saved yet");

  return (
    <div className="editor-shell">
      <header className="editor-topbar">
        <Link to="/" className="admin-brand">
          <img src={logo} alt="" />
          <span>Genesis Lab</span>
        </Link>
        <div className="editor-document-name">
          <strong>{documentName}</strong>
          <span className={`status-pill ${status}`}>{status === "issued" ? "Issued" : "Draft"}</span>
          <small className={dirty && !working ? "unsaved" : ""} role="status">{saveState}</small>
        </div>
        <div className="editor-topbar-links">
          <Link to="/">View website</Link>
          <button className="logout-button" onClick={handleLogout}>Log out</button>
        </div>
      </header>

      <ReportRibbon
        busy={busy}
        canUndo={history.canUndo}
        canRedo={history.canRedo}
        showQr={report.showQr !== false}
        onNew={startNew}
        onSave={() => persist()}
        onPrint={printCertificate}
        onDownload={downloadPdf}
        onUndo={history.undo}
        onRedo={history.redo}
        onAddRow={handleAddRow}
        onDeleteRow={handleDeleteRow}
        onToggleQr={() => history.set((current) => ({ ...current, showQr: current.showQr === false }))}
      />

      {error && <div className="editor-error" role="alert">{error}</div>}

      <div className="editor-body">
        <aside className="admin-sidebar">
          <div className="admin-sidebar-heading">
            <div><span>LAB REPORTS</span><h2>{reports.length} saved</h2></div>
            <button onClick={startNew} title="Create new report">+</button>
          </div>
          <input
            className="report-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search client or job"
            aria-label="Search reports"
          />
          <div className="report-list">
            {visibleReports.length === 0 && <p>{search ? "No matching reports." : "No saved reports yet."}</p>}
            {visibleReports.map((item) => (
              <div key={item.id} className={`report-list-item${item.id === report.id ? " active" : ""}`}>
                <button type="button" className="report-list-open" onClick={() => openReport(item)}>
                  <strong>{toPlainText(item.clientName) || "Unnamed client"}</strong>
                  <span>{item.reportNumber}{item.status === "draft" ? " · Draft" : ""}</span>
                </button>
                <button
                  type="button"
                  className="delete-report-button"
                  onClick={() => deleteSavedReport(item)}
                  disabled={busy}
                  title={`Delete ${item.reportNumber || "report"}`}
                  aria-label={`Delete ${item.reportNumber || "report"}`}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </aside>

        <main className="editor-canvas">
          <div className="mobile-report-nav">
            <label>
              Saved reports
              <select
                value={reports.some((item) => item.id === report.id) ? report.id : ""}
                onChange={(event) => {
                  const selected = reports.find((item) => item.id === event.target.value);
                  if (selected) openReport(selected);
                }}
              >
                <option value="">New unsaved report</option>
                {reports.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.reportNumber} · {toPlainText(item.clientName) || "Unnamed client"}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <ReportDocument report={report} editor={editor} zoom={zoom} onPageCount={setPageCount} />
        </main>
      </div>

      <footer className="editor-statusbar">
        <span>Page{pageCount > 1 ? "s" : ""} {pageCount} &middot; {report.results.length} sample{report.results.length === 1 ? "" : "s"}</span>
        <div className="editor-zoom">
          <button type="button" onClick={() => changeZoom(-1)} aria-label="Zoom out">−</button>
          <button type="button" className="editor-zoom-value" onClick={() => setZoom("fit")} title="Fit to window">
            {zoom === "fit" ? "Fit" : `${Math.round(zoom * 100)}%`}
          </button>
          <button type="button" onClick={() => changeZoom(1)} aria-label="Zoom in">+</button>
        </div>
      </footer>
    </div>
  );
}
