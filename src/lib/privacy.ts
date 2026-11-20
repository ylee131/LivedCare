/**
 * Lightweight identifying-information detection.
 *
 * Used twice:
 *  - in the browser, to gently warn the patient before they continue;
 *  - on the server, to redact anything that slipped through BEFORE text is
 *    sent to the model.
 *
 * This is a safety net, not a guarantee. The primary protection is asking
 * people not to enter identifying information.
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
