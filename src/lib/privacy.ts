/**
 * Lightweight identifying-information detection.
 *
 * Layers of protection, in order:
 *  1. Instructions: patients are told (landing page, "Before you continue",
 *     and next to every text box) to use only synthetic or de-identified
 *     information. This is the PRIMARY protection.
 *  2. Browser, live: a gentle note under a text box while typing.
 *  3. Browser, before sending: submission pauses and the patient is asked to
 *     review if a pattern is found (see `IdentifierCheck`). Nothing is sent
 *     until they choose what to do.
 *  4. Server: anything matching these patterns is replaced with "[removed]"
 *     BEFORE text is sent to the model.
 *
 * IMPORTANT: these patterns are an ADDITIONAL SAFEGUARD ONLY. They catch
 * obvious formats (emails, US phone numbers, SSNs, numeric dates, labeled
 * record/ID numbers, common street-address formats, "my name is …"). They
 * CANNOT detect every form of identifying information — e.g. most names,
 * unusual formats, rare conditions, or combinations of details. User-facing
 * copy must never claim otherwise.
 */

interface Detector {
  kind: string;
  label: string;
  pattern: RegExp;
}

const DETECTORS: Detector[] = [
  { kind: "email", label: "an email address", pattern: /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi },
  { kind: "ssn", label: "a Social Security number", pattern: /\b\d{3}-\d{2}-\d{4}\b/g },
  {
    kind: "phone",
    label: "a phone number",
    pattern: /(?:\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g,
  },
  {
    kind: "date",
    label: "a date (like a birth date)",
    pattern: /\b(?:0?[1-9]|1[0-2])[/-](?:0?[1-9]|[12]\d|3[01])[/-](?:19|20)?\d{2}\b/g,
  },
  {
    kind: "mrn",
    label: "a medical record or ID number",
    pattern: /\b(?:MRN|medical record(?: number)?|member id|patient id|record #?)\s*[:#]?\s*[A-Z0-9-]{4,}\b/gi,
  },
  {
    kind: "address",
    label: "a street address",
    pattern:
      /\b\d{1,5}\s+(?:[A-Z][a-z]+\s){0,3}(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr|Place|Pl|Court|Ct|Parkway|Pkwy)\b\.?/g,
  },
  {
    kind: "name",
    label: "a name",
    pattern: /\b(?:[Mm]y name is|[Ii] am called|[Ii]'m called)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?/g,
  },
];

export interface PiiFinding {
  kind: string;
  label: string;
}

export function detectIdentifyingInfo(text: string): PiiFinding[] {
  const found = new Map<string, PiiFinding>();
  for (const d of DETECTORS) {
    d.pattern.lastIndex = 0;
    if (d.pattern.test(text)) found.set(d.kind, { kind: d.kind, label: d.label });
    d.pattern.lastIndex = 0;
  }
  return [...found.values()];
}

export function redactIdentifyingInfo(text: string): { text: string; count: number } {
  let count = 0;
  let out = text;
  for (const d of DETECTORS) {
    out = out.replace(d.pattern, () => {
      count += 1;
      return "[removed]";
    });
  }
  return { text: out, count };
}

/** Location of the first likely identifier, so the editor can highlight it. */
export function firstIdentifierMatch(text: string): { start: number; end: number; label: string } | null {
  let best: { start: number; end: number; label: string } | null = null;
  for (const d of DETECTORS) {
    d.pattern.lastIndex = 0;
    const m = d.pattern.exec(text);
    d.pattern.lastIndex = 0;
    if (m && (!best || m.index < best.start)) best = { start: m.index, end: m.index + m[0].length, label: d.label };
  }
  return best;
}
