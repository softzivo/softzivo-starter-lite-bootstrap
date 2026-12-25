class Html {
  constructor(text) {
    this.text = text;
  }
  toString() {
    return this.text;
  }
}

const signs = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

function write(value) {
  if (value instanceof Html) return value.text;
  if (Array.isArray(value)) return value.map(write).join("");
  if (value === null || value === undefined || value === false) return "";
  return String(value).replace(/[&<>"']/g, (sign) => signs[sign]);
}

/**
 * Builds a piece of a page: html`<b>${name}</b>`. Values are escaped, so a name
 * that holds HTML shows up as text. Always build HTML with this.
 */
export const html = (strings, ...values) =>
  new Html(strings.map((text, i) => text + (i < values.length ? write(values[i]) : "")).join(""));

/** Puts new content into an element and keeps the focus where it was. */
export function fill(element, content) {
  const focused = document.activeElement?.id;
  element.innerHTML = write(content);
  if (focused && document.activeElement?.id !== focused) document.getElementById(focused)?.focus();
}
