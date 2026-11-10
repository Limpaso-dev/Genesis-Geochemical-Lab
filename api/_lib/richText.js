// Shared by the API and the browser. Certificate fields hold a small, safe subset
// of HTML so text can be bold, coloured and so on, as in a word processor.

const ALLOWED_TAGS = new Set(["b", "strong", "i", "em", "u", "s", "sub", "sup", "br", "span", "font", "div", "p"]);
const ALLOWED_STYLES = new Set([
  "color",
  "background-color",
  "font-size",
  "font-family",
  "font-weight",
  "font-style",
  "text-decoration",
  "text-decoration-line",
  "text-align",
]);
const SAFE_STYLE_VALUE = /^[\w\s#.,%()'+-]+$/;
const UNSAFE_STYLE_VALUE = /url|expression|javascript|behavior/i;
const SAFE_ATTRIBUTE_VALUE = /^[\w\s#,'-]+$/;
const TAG_PATTERN = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:"[^"]*"|'[^']*'|[^'"<>])*)>/g;
const ENTITY_PATTERN = /&(#\d+|#x[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/g;
const NAMED_ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function decodeEntities(text) {
  return text.replace(ENTITY_PATTERN, (entity, body) => {
    if (body[0] !== "#") return NAMED_ENTITIES[body] ?? entity;
    const code = body[1].toLowerCase() === "x" ? parseInt(body.slice(2), 16) : Number(body.slice(1));
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity;
  });
}

function escapeText(text) {
  return text
    .replace(/&(?!(?:[a-zA-Z][a-zA-Z0-9]*|#\d+|#x[0-9a-fA-F]+);)/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function readAttribute(attributes, name) {
  const match = attributes.match(new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, "i"));
  return match ? match[1] ?? match[2] ?? match[3] ?? "" : "";
}

function cleanStyle(raw) {
  return decodeEntities(raw)
    .replace(/"/g, "'")
    .split(";")
    .map((declaration) => {
      const separator = declaration.indexOf(":");
      if (separator === -1) return "";
      const property = declaration.slice(0, separator).trim().toLowerCase();
      const value = declaration.slice(separator + 1).trim();
      if (!ALLOWED_STYLES.has(property) || !value) return "";
      if (!SAFE_STYLE_VALUE.test(value) || UNSAFE_STYLE_VALUE.test(value)) return "";
      return `${property}:${value}`;
    })
    .filter(Boolean)
    .join(";");
}

function buildOpenTag(tag, attributes) {
  let html = `<${tag}`;
  const style = cleanStyle(readAttribute(attributes, "style"));
  if (style) html += ` style="${style}"`;

  if (tag === "font") {
    for (const name of ["color", "face"]) {
      const value = decodeEntities(readAttribute(attributes, name)).replace(/"/g, "'");
      if (value && SAFE_ATTRIBUTE_VALUE.test(value)) html += ` ${name}="${value}"`;
    }
  }

  if (tag === "div" || tag === "p") {
    const align = readAttribute(attributes, "align").toLowerCase();
    if (["left", "center", "right", "justify"].includes(align)) html += ` align="${align}"`;
  }

  return `${html}>`;
}

export function sanitizeRichText(input) {
  const html = String(input ?? "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, "");

  let output = "";
  let cursor = 0;
  const open = [];

  for (const match of html.matchAll(TAG_PATTERN)) {
    output += escapeText(html.slice(cursor, match.index));
    cursor = match.index + match[0].length;

    const closing = match[1] === "/";
    const tag = match[2].toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) continue;
    if (tag === "br") {
      output += "<br>";
      continue;
    }

    if (closing) {
      const position = open.lastIndexOf(tag);
      if (position === -1) continue;
      while (open.length > position) output += `</${open.pop()}>`;
    } else {
      open.push(tag);
      output += buildOpenTag(tag, match[3]);
    }
  }

  output += escapeText(html.slice(cursor));
  while (open.length) output += `</${open.pop()}>`;
  return output.replace(/(?:<br>)+$/, "");
}

export function toPlainText(input) {
  const withoutTags = String(input ?? "")
    .replace(/<br\s*\/?>|<\/(?:div|p)>/gi, " ")
    .replace(/<\/?[a-zA-Z][^<>]*>/g, "");
  return decodeEntities(withoutTags).replace(/\s+/g, " ").trim();
}
