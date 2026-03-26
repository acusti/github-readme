// Character width lookup for approximating text width in SVG
// Based on Arial/sans-serif at font-size 1px
const CHAR_WIDTHS: Record<string, number> = {
  a: 0.56, b: 0.56, c: 0.5, d: 0.56, e: 0.56, f: 0.28, g: 0.56, h: 0.56,
  i: 0.22, j: 0.22, k: 0.5, l: 0.22, m: 0.83, n: 0.56, o: 0.56, p: 0.56,
  q: 0.56, r: 0.33, s: 0.5, t: 0.28, u: 0.56, v: 0.5, w: 0.72, x: 0.5,
  y: 0.5, z: 0.5,
  A: 0.67, B: 0.67, C: 0.72, D: 0.72, E: 0.67, F: 0.61, G: 0.78, H: 0.72,
  I: 0.28, J: 0.5, K: 0.67, L: 0.56, M: 0.83, N: 0.72, O: 0.78, P: 0.67,
  Q: 0.78, R: 0.72, S: 0.67, T: 0.61, U: 0.72, V: 0.67, W: 0.94, X: 0.67,
  Y: 0.67, Z: 0.61,
  "0": 0.56, "1": 0.56, "2": 0.56, "3": 0.56, "4": 0.56, "5": 0.56,
  "6": 0.56, "7": 0.56, "8": 0.56, "9": 0.56,
  " ": 0.28, ".": 0.28, ",": 0.28, ":": 0.28, ";": 0.28, "!": 0.28,
  "?": 0.56, "-": 0.33, "+": 0.58, "/": 0.28, "(": 0.33, ")": 0.33,
  "'": 0.19, '"': 0.35, "#": 0.56, "%": 0.89, "&": 0.67, "@": 1.02,
  _: 0.56, "=": 0.58, "*": 0.39,
};

export function measureText(text: string, fontSize: number = 12): number {
  let width = 0;
  for (const char of text) {
    width += CHAR_WIDTHS[char] ?? 0.56;
  }
  return width * fontSize;
}

export function kFormatter(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
  if (num >= 1000) return (num / 1000).toFixed(1) + "k";
  return num.toString();
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function clampValue(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
