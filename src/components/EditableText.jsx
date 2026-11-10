import { useLayoutEffect, useRef } from "react";
import { sanitizeRichText } from "../../api/_lib/richText.js";

export default function EditableText({
  fieldKey,
  value,
  editor,
  label,
  plain = false,
  multiline = false,
  placeholder = "",
  className = "",
}) {
  const hostRef = useRef(null);
  const renderedValue = useRef(null);
  const editable = Boolean(editor);
  const classes = `rd-field ${className}`.trim();

  // The browser owns the text while someone types. It is only rewritten from
  // outside, for example by undo, or the cursor would jump on every keystroke.
  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host || !editable || renderedValue.current === value) return;
    renderedValue.current = value;
    if (plain) host.textContent = value;
    else host.innerHTML = value;
  }, [value, editable, plain]);

  if (!editable) {
    if (plain) return <div className={classes}>{value}</div>;
    return <div className={classes} dangerouslySetInnerHTML={{ __html: sanitizeRichText(value) }} />;
  }

  function handleInput(event) {
    const host = event.currentTarget;
    if (!host.textContent && !host.querySelector("img")) host.innerHTML = "";

    const next = plain ? host.textContent.replace(/\xa0/g, " ") : sanitizeRichText(host.innerHTML);
    renderedValue.current = next;
    editor.onField(fieldKey, next);
  }

  function handlePaste(event) {
    event.preventDefault();
    const text = event.clipboardData.getData("text/plain");
    if (!text || editor.onPasteText(fieldKey, text)) return;
    document.execCommand("insertText", false, multiline ? text : text.replace(/\s*[\r\n]+\s*/g, " "));
  }

  return (
    <div
      ref={hostRef}
      className={classes}
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      role="textbox"
      aria-label={label}
      aria-multiline={multiline}
      data-field={fieldKey}
      data-plain={plain}
      data-placeholder={placeholder}
      onInput={handleInput}
      onPaste={handlePaste}
      onFocus={() => editor.onFocus(fieldKey)}
      onKeyDown={(event) => editor.onKeyDown(event, fieldKey, multiline)}
    />
  );
}
