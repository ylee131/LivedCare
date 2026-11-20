import type { Borough } from "./types";

/** Maps a 5-digit ZIP to an NYC borough using USPS prefix ranges. Returns null outside NYC. */
export function boroughForZip(zip: string): Borough | null {
  if (!/^\d{5}$/.test(zip)) return null;
  const n = Number(zip);
  const p3 = zip.slice(0, 3);
  if (n >= 10001 && n <= 10282) return "Manhattan";
  if (p3 === "103") return "Staten Island";
  if (p3 === "104") return "Bronx";
  if (p3 === "112") return "Brooklyn";
  if (["110", "111", "113", "114", "116"].includes(p3)) {
    // 110xx outside Queens (Nassau County) — only 11004/11005 are in NYC.
    if (p3 === "110" && !["11004", "11005"].includes(zip)) return null;
    return "Queens";
  }
  return null;
}

export function isValidZip(zip: string): boolean {
  return /^\d{5}$/.test(zip);
}
