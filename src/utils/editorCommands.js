// Formatting commands for the certificate's click-to-edit fields.

const FIELD_SELECTOR = "[data-field]";
let savedRange = null;

export const NO_FORMAT = {
  active: false,
  plain: false,
  bold: false,
  italic: false,
  underline: false,
  family: "",
  size: "",
};

function anchorElement(selection) {
  const node = selection?.anchorNode;
  if (!node) return null;
  return node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
}

function focusedField() {
  const selection = window.getSelection();
  if (!selection?.rangeCount) return null;
  return anchorElement(selection)?.closest(FIELD_SELECTOR) ?? null;
}

export function rememberSelection() {
  if (focusedField()) savedRange = window.getSelection().getRangeAt(0).cloneRange();
}

function restoreSelection() {
  if (!savedRange) return null;
  const start = savedRange.startContainer;
  const element = start.nodeType === Node.ELEMENT_NODE ? start : start.parentElement;
  const field = element?.closest(FIELD_SELECTOR);
  if (!field?.isConnected) return null;

  field.focus({ preventScroll: true });
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(savedRange);
  return field;
}

function notifyChanged(field) {
  field.dispatchEvent(new Event("input", { bubbles: true }));
}

// With only a cursor in a field, formatting applies to that whole field.
function applyToSelection(action) {
  const field = restoreSelection();
  if (!field || field.dataset.plain === "true") return;

  const selection = window.getSelection();
  const cursorOnly = selection.isCollapsed;
  if (cursorOnly) {
    const everything = document.createRange();
    everything.selectNodeContents(field);
    selection.removeAllRanges();
    selection.addRange(everything);
  }

  document.execCommand("styleWithCSS", false, "false");
  action(field);

  const after = window.getSelection();
  if (cursorOnly && after.rangeCount) after.collapseToEnd();
  rememberSelection();
}

export function toggleFormat(command) {
  applyToSelection(() => document.execCommand(command));
}

export function setAlignment(command) {
  const field = restoreSelection();
  if (!field || field.dataset.plain === "true") return;
  document.execCommand(command);
  rememberSelection();
}

export function setTextColor(color) {
  applyToSelection(() => document.execCommand("foreColor", false, color));
}

export function setFontFamily(family) {
  applyToSelection(() => document.execCommand("fontName", false, family));
}

export function setFontSize(points) {
  applyToSelection((field) => {
    // The browser only offers sizes 1-7, so mark the text with one and convert it to points.
    document.execCommand("fontSize", false, "7");
    field.querySelectorAll('font[size="7"]').forEach((font) => {
      const span = document.createElement("span");
      span.style.fontSize = `${points}pt`;
      if (font.color) span.style.color = font.color;
      if (font.face) span.style.fontFamily = font.face;
      span.innerHTML = font.innerHTML;
      font.replaceWith(span);
    });
    notifyChanged(field);
  });
}

export function readFormat() {
  const field = focusedField();
  if (!field) return NO_FORMAT;

  const style = window.getComputedStyle(anchorElement(window.getSelection()));
  return {
    active: true,
    plain: field.dataset.plain === "true",
    bold: document.queryCommandState("bold"),
    italic: document.queryCommandState("italic"),
    underline: document.queryCommandState("underline"),
    family: style.fontFamily.split(",")[0].replace(/["']/g, "").trim(),
    size: String(Math.round(parseFloat(style.fontSize) * 0.75 * 2) / 2),
  };
}

export function placeCaretAtEnd(element) {
  element.focus({ preventScroll: false });
  const range = document.createRange();
  range.selectNodeContents(element);
  range.collapse(false);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
}

export function focusNeighbourField(from, direction) {
  const fields = [...document.querySelectorAll(`.rd-editor ${FIELD_SELECTOR}`)];
  const next = fields[fields.indexOf(from) + direction];
  if (next) placeCaretAtEnd(next);
}

export function focusField(path) {
  const target = document.querySelector(`.rd-editor [data-field="${CSS.escape(path)}"]`);
  if (target) placeCaretAtEnd(target);
  return Boolean(target);
}
