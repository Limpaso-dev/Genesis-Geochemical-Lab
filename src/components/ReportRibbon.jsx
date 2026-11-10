import { useEffect, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  FileDown,
  FilePlus2,
  Italic,
  Plus,
  Printer,
  QrCode,
  Redo2,
  Save,
  Trash2,
  Underline,
  Undo2,
} from "lucide-react";
import {
  NO_FORMAT,
  readFormat,
  rememberSelection,
  setAlignment,
  setFontFamily,
  setFontSize,
  setTextColor,
  toggleFormat,
} from "../utils/editorCommands";

const FONTS = ["Calibri", "Arial", "Cambria", "Times New Roman"];
const SIZES = ["8", "9", "10", "11", "12", "14", "16", "18", "20", "24", "28", "36"];
const COLORS = [
  { name: "Black", value: "#000000" },
  { name: "Red", value: "#ff0000" },
  { name: "Orange", value: "#ed7d31" },
  { name: "Blue", value: "#2f5496" },
  { name: "Navy", value: "#1f3864" },
  { name: "Green", value: "#23855c" },
];

function keepSelection(event) {
  event.preventDefault();
}

function RibbonButton({ icon, label, showLabel = false, active = false, ...props }) {
  const Icon = icon;
  return (
    <button
      type="button"
      className={`ribbon-button${active ? " active" : ""}${showLabel ? " labelled" : ""}`}
      title={label}
      aria-label={label}
      aria-pressed={active}
      onMouseDown={keepSelection}
      {...props}
    >
      <Icon size={showLabel ? 19 : 16} aria-hidden="true" />
      {showLabel && <span>{label}</span>}
    </button>
  );
}

function RibbonGroup({ caption, children }) {
  return (
    <div className="ribbon-group">
      <div className="ribbon-group-tools">{children}</div>
      <span className="ribbon-caption">{caption}</span>
    </div>
  );
}

function withCurrent(options, current) {
  return current && !options.includes(current) ? [current, ...options] : options;
}

export default function ReportRibbon({
  busy,
  canUndo,
  canRedo,
  showQr,
  onNew,
  onSave,
  onPrint,
  onDownload,
  onUndo,
  onRedo,
  onAddRow,
  onDeleteRow,
  onToggleQr,
}) {
  const [format, setFormat] = useState(NO_FORMAT);

  useEffect(() => {
    const update = () => {
      rememberSelection();
      setFormat(readFormat());
    };
    document.addEventListener("selectionchange", update);
    return () => document.removeEventListener("selectionchange", update);
  }, []);

  const formattingOff = !format.active || format.plain;

  return (
    <div className="ribbon" role="toolbar" aria-label="Certificate editing tools">
      <RibbonGroup caption="File">
        <RibbonButton icon={FilePlus2} label="New" showLabel onClick={onNew} disabled={busy} />
        <RibbonButton icon={Save} label="Save" showLabel onClick={onSave} disabled={busy} />
        <RibbonButton icon={Printer} label="Print" showLabel onClick={onPrint} disabled={busy} />
        <RibbonButton icon={FileDown} label="Download PDF" showLabel onClick={onDownload} disabled={busy} />
      </RibbonGroup>

      <RibbonGroup caption="History">
        <RibbonButton icon={Undo2} label="Undo" onClick={onUndo} disabled={!canUndo} />
        <RibbonButton icon={Redo2} label="Redo" onClick={onRedo} disabled={!canRedo} />
      </RibbonGroup>

      <RibbonGroup caption="Font">
        <div className="ribbon-stacked">
          <div className="ribbon-row">
            <select
              className="ribbon-font"
              aria-label="Font"
              value={format.family}
              disabled={formattingOff}
              onChange={(event) => setFontFamily(event.target.value)}
            >
              {!format.family && <option value="">Font</option>}
              {withCurrent(FONTS, format.family).map((font) => <option key={font} value={font}>{font}</option>)}
            </select>
            <select
              className="ribbon-size"
              aria-label="Font size"
              value={format.size}
              disabled={formattingOff}
              onChange={(event) => setFontSize(event.target.value)}
            >
              {!format.size && <option value="">Size</option>}
              {withCurrent(SIZES, format.size).map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
          </div>
          <div className="ribbon-row">
            <RibbonButton icon={Bold} label="Bold" active={format.bold} disabled={formattingOff} onClick={() => toggleFormat("bold")} />
            <RibbonButton icon={Italic} label="Italic" active={format.italic} disabled={formattingOff} onClick={() => toggleFormat("italic")} />
            <RibbonButton icon={Underline} label="Underline" active={format.underline} disabled={formattingOff} onClick={() => toggleFormat("underline")} />
            <span className="ribbon-swatches">
              {COLORS.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  className="ribbon-swatch"
                  style={{ background: color.value }}
                  title={`${color.name} text`}
                  aria-label={`${color.name} text`}
                  disabled={formattingOff}
                  onMouseDown={keepSelection}
                  onClick={() => setTextColor(color.value)}
                />
              ))}
            </span>
          </div>
        </div>
      </RibbonGroup>

      <RibbonGroup caption="Align">
        <RibbonButton icon={AlignLeft} label="Align left" disabled={formattingOff} onClick={() => setAlignment("justifyLeft")} />
        <RibbonButton icon={AlignCenter} label="Align center" disabled={formattingOff} onClick={() => setAlignment("justifyCenter")} />
        <RibbonButton icon={AlignRight} label="Align right" disabled={formattingOff} onClick={() => setAlignment("justifyRight")} />
      </RibbonGroup>

      <RibbonGroup caption="Samples">
        <RibbonButton icon={Plus} label="Add row" showLabel onClick={onAddRow} />
        <RibbonButton icon={Trash2} label="Delete row" showLabel onClick={onDeleteRow} />
      </RibbonGroup>

      <RibbonGroup caption="Certificate">
        <RibbonButton icon={QrCode} label="QR code" showLabel active={showQr} onClick={onToggleQr} />
      </RibbonGroup>
    </div>
  );
}
