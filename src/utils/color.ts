/**
 * Converts a 3- or 6-digit hex color string into an rgba() CSS color string.
 * Falls back to the provided fallback hex if the input is invalid.
 */
export function hexToRgba(hex: string, opacity: number, fallback = "#8b8b8b"): string {
  const clean = (hex || "").trim().replace(/^#/, "");
  let fullHex = clean;

  if (/^[0-9a-f]{3}$/i.test(clean)) {
    fullHex = clean
      .split("")
      .map((c) => c + c)
      .join("");
  }

  if (!/^[0-9a-f]{6}$/i.test(fullHex)) {
    return hexToRgba(fallback, opacity, "#000000");
  }

  const r = parseInt(fullHex.slice(0, 2), 16);
  const g = parseInt(fullHex.slice(2, 4), 16);
  const b = parseInt(fullHex.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

