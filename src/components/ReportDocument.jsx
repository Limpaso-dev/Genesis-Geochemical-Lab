import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { QRCodeSVG } from "qrcode.react";
import "@fontsource/carlito/400.css";
import "@fontsource/carlito/700.css";
import "@fontsource/carlito/400-italic.css";
import "@fontsource/carlito/700-italic.css";
import "@fontsource/abril-fatface/400.css";
import EditableText from "./EditableText";
import { placeCaretAtEnd } from "../utils/editorCommands";
import { formatStampDate, signatureFor, textOf } from "../utils/reportStore";
import {
  CONTINUATION_TOP,
  FLOW_TOP,
  PT_PER_PX,
  SHEET_GAP_PX,
  SHEET_HEIGHT_PX,
  SHEET_WIDTH_PX,
  paginate,
  withRowCount,
} from "../utils/reportLayout";
import "../report-document.css";

const BACKGROUND = "/report-reference/image-01-obj8-675x1200.jpg";
const LOGO = "/report-reference/image-04-obj47-346x275.jpg";
const STAR_POINTS = "375.12,729.48 376.68,736.44 381.72,736.44 377.64,740.64 379.2,747.6 375.12,743.4 371.04,747.6 372.6,740.64 368.4,736.44 373.56,736.44";
const METHOD_ROWS = ["A", "B", "C"];

function pixelsToPoints(element) {
  return element ? Math.round(element.getBoundingClientRect().height * PT_PER_PX * 10) / 10 : 0;
}

function measureSheets(root) {
  const block = (name) => pixelsToPoints(root.querySelector(`[data-m="${name}"]`));
  return {
    details: block("details"),
    head: block("head"),
    method: block("method"),
    disclaimer: block("disclaimer"),
    signoff: block("signoff"),
    rows: [...root.querySelectorAll('[data-m="row"]')].map(pixelsToPoints),
  };
}

// The sample's short "22 JUNE" fits at full size; longer months must still clear the stars.
function stampDateClass(text) {
  if (text.length <= 14) return "rd-stamp-date";
  if (text.length === 15) return "rd-stamp-date rd-stamp-date-15";
  return text.length === 16 ? "rd-stamp-date rd-stamp-date-16" : "rd-stamp-date rd-stamp-date-long";
}

function Star({ className }) {
  return (
    <svg className={`rd-star ${className}`} viewBox="364 724 22 28" aria-hidden="true">
      <polygon points={STAR_POINTS} fill="#4472c4" stroke="#2f528f" strokeWidth="1" strokeMiterlimit="8" />
    </svg>
  );
}

function Sheet({ report, page, pageIndex, pageCount, gaps, editor }) {
  const field = (path, value, options = {}) => (
    <EditableText fieldKey={path} value={value ?? ""} editor={editor} label={options.label || path} {...options} />
  );
  const label = (key, options = {}) => field(`text.${key}`, textOf(report, key), { label: key, ...options });
  const rows = report.results.slice(page.start, page.end);
  const technicalSignature = signatureFor(report.technicalStaff);
  const authorizerSignature = signatureFor(report.authorizer);

  return (
    <section className="rd-sheet">
      <img className="rd-background" src={BACKGROUND} alt="" />

      {page.first && (
        <>
          <img className="rd-logo" src={LOGO} alt="Genesis Geochemical Laboratory logo" />
          {label("labName", { className: "rd-lab-name" })}
          {label("labLocation", { className: "rd-lab-line rd-lab-location" })}
          {label("labBox", { className: "rd-lab-line rd-lab-box" })}
          {label("labWebsite", { className: "rd-lab-line rd-lab-website" })}
          <svg className="rd-header-rule" viewBox="0 0 595.3 841.9" aria-hidden="true">
            <polygon points="56.7,157.2 570.1,157.85 570.1,158.85 56.7,158.2" fill="#000" />
          </svg>
        </>
      )}

      <div className="rd-flow" style={{ top: `${page.first ? FLOW_TOP : CONTINUATION_TOP}pt` }}>
        {page.first && (
          <table className="rd-table rd-details" data-m="details">
            <colgroup><col style={{ width: "113.15pt" }} /><col style={{ width: "214.15pt" }} /></colgroup>
            <tbody>
              <tr>
                <td>{label("clientLabel")}</td>
                <td>{field("clientName", report.clientName, { label: "Client name", placeholder: "Click to type client name" })}</td>
              </tr>
              <tr>
                <td>{label("jobLabel")}</td>
                <td>{field("reportNumber", report.reportNumber, { label: "Job number", plain: true })}</td>
              </tr>
              <tr>
                <td>{label("samplesLabel")}</td>
                <td><div className="rd-field">{report.results.length}</div></td>
              </tr>
              <tr>
                <td>{label("typeLabel")}</td>
                <td>{field("sampleType", report.sampleType, { label: "Sample type", placeholder: "soil, core, rock, carbon, solution" })}</td>
              </tr>
              <tr>
                <td>{label("receivedLabel")}</td>
                <td>{field("dateReceived", report.dateReceived, { label: "Date received", plain: true, placeholder: "YYYY-MM-DD" })}</td>
              </tr>
              <tr>
                <td>{label("assayLabel")}</td>
                <td>{field("assayMethod", report.assayMethod, { label: "Assay method" })}</td>
              </tr>
            </tbody>
          </table>
        )}

        {rows.length > 0 && (
          <table className="rd-table rd-results" style={{ marginTop: page.first ? `${gaps[0]}pt` : 0 }}>
            <colgroup>
              <col style={{ width: "70.65pt" }} />
              <col style={{ width: "155.25pt" }} />
              <col style={{ width: "135.15pt" }} />
              <col style={{ width: "120.35pt" }} />
            </colgroup>
            <thead data-m="head">
              <tr>
                <th className="rd-col-sno">{label("snoHead", { className: "rd-highlight" })}</th>
                <th>{label("sampleHead", { className: "rd-highlight" })}</th>
                <th>{label("auHead", { className: "rd-highlight" })}</th>
                <th>{label("cuHead", { className: "rd-highlight" })}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, offset) => {
                const index = page.start + offset;
                return (
                  <tr key={index} data-m="row">
                    <td className="rd-col-sno">
                      <div className="rd-field">{index + 1}.</div>
                      {editor && index === report.results.length - 1 && (
                        <button type="button" className="rd-row-add" onClick={() => editor.onInsertRow(index)} title="Add another sample row">
                          + Add row
                        </button>
                      )}
                    </td>
                    <td>{field(`results.${index}.sampleId`, row.sampleId, { label: `Sample ${index + 1} ID`, placeholder: "Sample ID" })}</td>
                    <td className="rd-col-au">{field(`results.${index}.au`, row.au, { label: `Sample ${index + 1} gold`, placeholder: "0.00" })}</td>
                    <td className="rd-col-cu">
                      {field(`results.${index}.cu`, row.cu, { label: `Sample ${index + 1} copper`, placeholder: "0.00" })}
                      {editor && (
                        <button
                          type="button"
                          className="rd-row-remove"
                          onClick={() => editor.onRemoveRow(index)}
                          title="Remove this row"
                          aria-label={`Remove sample row ${index + 1}`}
                        >
                          ×
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {page.trailing && (
          <>
            <table className="rd-table rd-method" data-m="method" style={{ marginTop: `${gaps[1]}pt` }}>
              <colgroup>
                <col style={{ width: "56.45pt" }} />
                <col style={{ width: "127.6pt" }} />
                <col style={{ width: "177pt" }} />
                <col style={{ width: "120.35pt" }} />
              </colgroup>
              <tbody>
                <tr><td colSpan="4" className="rd-method-title">{label("methodTitle")}</td></tr>
                <tr>
                  <td />
                  <td>{label("methodHead2")}</td>
                  <td>{label("methodHead3")}</td>
                  <td>{label("methodHead4")}</td>
                </tr>
                {METHOD_ROWS.map((row) => (
                  <tr key={row}>
                    <td>{label(`method${row}1`)}</td>
                    <td>{label(`method${row}2`)}</td>
                    <td>{label(`method${row}3`)}</td>
                    <td className="rd-col-tolerance">{label(`method${row}4`)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="rd-disclaimer" data-m="disclaimer" style={{ marginTop: `${gaps[2]}pt` }}>
              {field("disclaimer", report.disclaimer, { label: "Disclaimer", multiline: true })}
            </div>

            <div className="rd-signoff" data-m="signoff" style={{ marginTop: `${gaps[3]}pt` }}>
              {label("technicalLine", { className: "rd-sign-line rd-technical-line" })}
              {label("technicalSignature", { className: "rd-sign-line rd-technical-signature-line" })}
              {technicalSignature && <img className="rd-signature rd-technical-signature" src={technicalSignature} alt="" />}
              {field("technicalStaff", report.technicalStaff, { label: "Technical staff name", className: "rd-sign-name rd-technical-name", placeholder: "Name" })}

              {label("authorizerLine", { className: "rd-sign-line rd-authorizer-line" })}
              {label("authorizerSignature", { className: "rd-sign-line rd-authorizer-signature-line" })}
              {authorizerSignature && <img className="rd-signature rd-authorizer-signature" src={authorizerSignature} alt="" />}
              {field("authorizer", report.authorizer, { label: "Authorizer name", className: "rd-sign-name rd-authorizer-name", placeholder: "Name" })}

              {report.showQr !== false && (
                <div className="rd-qr">
                  <QRCodeSVG value={`${window.location.origin}/results/${report.id}`} size={232} level="M" />
                  <span>Scan to verify</span>
                </div>
              )}

              <div className="rd-stamp">
                {label("stampLine1", { className: "rd-stamp-line1" })}
                {label("stampLine2", { className: "rd-stamp-line2" })}
                <Star className="rd-star-left" />
                {field("stampDate", formatStampDate(report.stampDate), { label: "Stamp date", plain: true, className: stampDateClass(formatStampDate(report.stampDate)), placeholder: "22 JUNE 2026" })}
                <Star className="rd-star-right" />
                {label("stampAddress", { className: "rd-stamp-address" })}
                {label("stampPhone", { className: "rd-stamp-phone" })}
              </div>
            </div>
          </>
        )}
      </div>

      {pageCount > 1 && (
        <footer className="rd-page-footer">{report.reportNumber} &middot; Page {pageIndex + 1} of {pageCount}</footer>
      )}
    </section>
  );
}

export default function ReportDocument({ report, editor = null, zoom = "fit", onPageCount }) {
  const frameRef = useRef(null);
  const editorRef = useRef(null);
  const printRootRef = useRef(null);
  const activeFieldRef = useRef(null);
  const [measured, setMeasured] = useState(null);
  const [frameWidth, setFrameWidth] = useState(SHEET_WIDTH_PX);
  const [fontsReady, setFontsReady] = useState(false);

  const layout = useMemo(
    () => paginate(withRowCount(measured, report.results.length)),
    [measured, report.results.length],
  );
  const pageCount = layout.pages.length;
  const scale = zoom === "fit" ? Math.min(1, frameWidth / SHEET_WIDTH_PX) : zoom;

  // Heights are read from the unscaled copy, so zooming never changes page breaks.
  useLayoutEffect(() => {
    if (!printRootRef.current) return;
    const next = measureSheets(printRootRef.current);
    setMeasured((current) => (JSON.stringify(current) === JSON.stringify(next) ? current : next));
  }, [report, layout, fontsReady]);

  // A row can move to another page while being edited; keep the cursor with it.
  useLayoutEffect(() => {
    const root = editorRef.current;
    if (!root || !editor) return;

    const requested = editor.takeFocusRequest();
    const previous = activeFieldRef.current;
    const path = requested || (previous && !previous.isConnected ? previous.dataset.field : null);
    if (path) {
      const target = root.querySelector(`[data-field="${CSS.escape(path)}"]`);
      if (target) placeCaretAtEnd(target);
    }

    const active = document.activeElement;
    activeFieldRef.current = active?.dataset?.field && root.contains(active) ? active : null;
  });

  useEffect(() => {
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) setFontsReady(true);
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!frameRef.current) return undefined;
    const observer = new ResizeObserver(([entry]) => setFrameWidth(entry.contentRect.width));
    observer.observe(frameRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    onPageCount?.(pageCount);
  }, [onPageCount, pageCount]);

  const renderSheets = (sheetEditor) => layout.pages.map((page, index) => (
    <Sheet
      key={index}
      report={report}
      page={page}
      pageIndex={index}
      pageCount={pageCount}
      gaps={layout.gaps}
      editor={sheetEditor}
    />
  ));

  const stackHeight = pageCount * SHEET_HEIGHT_PX + (pageCount - 1) * SHEET_GAP_PX;

  return (
    <div className="rd-frame" ref={frameRef}>
      <div className="rd-scaled" style={{ width: SHEET_WIDTH_PX * scale, height: stackHeight * scale }}>
        <div
          ref={editorRef}
          className={`rd-stack${editor ? " rd-editor" : ""}`}
          style={{ transform: `scale(${scale})`, gap: SHEET_GAP_PX }}
        >
          {renderSheets(editor)}
        </div>
      </div>

      {createPortal(
        <div className="rd-print-root" ref={printRootRef} aria-hidden="true">{renderSheets(null)}</div>,
        document.body,
      )}
    </div>
  );
}
