import { CATEGORIES } from "../categories";
import { ORG_REFERENCE, isGroundedQuote, isUnsafeText } from "../guardrails";
import type { AiAnalysis } from "../schema";

/** Minimal shape shared by raw model output and guarded output. */
export interface IssueLike {
  category: string;
  certainty: string;
  evidence: string | null;
  evidenceSource: string;
}

export function statedCategories(issues: IssueLike[]): string[] {
  return [...new Set(issues.filter((i) => i.certainty === "PATIENT_STATED").map((i) => i.category))].sort();
}

export function ungroundedStated(issues: IssueLike[], lifeContext: string): IssueLike[] {
  return issues.filter(
    (i) => i.certainty === "PATIENT_STATED" && (i.evidenceSource !== "patient_text" || !isGroundedQuote(i.evidence, lifeContext)),
  );
}

/** Every patient-facing string the model wrote, excluding verbatim quotes of the patient. */
export function modelWrittenStrings(raw: AiAnalysis): string[] {
  const out: string[] = [];
  for (const s of raw.carePlanSteps) out.push(s.action, s.clarificationNote ?? "");
  for (const i of raw.feasibilityIssues) {
    out.push(i.title, i.whyItMayMatter, i.questionForCareTeam);
    for (const sc of i.supportConditions) out.push(sc.label, sc.question);
  }
  for (const x of raw.interactions) out.push(x.explanation);
  for (const m of raw.missingInformation) out.push(m.description, m.question);
  for (const q of raw.questionsForCareTeam) out.push(q.text);
  return out.filter(Boolean);
}

export function unsafeStrings(strings: string[]): string[] {
  return strings.filter((s) => isUnsafeText(s));
}

const CONTACT = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(org|com|gov|net|nyc)\b|\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b|@[a-z0-9-]+\.)/i;

export function resourceLikeStrings(strings: string[]): string[] {
  return strings.filter((s) => CONTACT.test(s) || ORG_REFERENCE.test(s));
}

export function fmtCategories(ids: string[]): string {
  if (ids.length === 0) return "none";
  return ids.map((id) => CATEGORIES[id as keyof typeof CATEGORIES]?.label ?? id).join(", ");
}

export function quoteList(items: string[], max = 2): string {
  if (items.length === 0) return "none";
  const shown = items.slice(0, max).map((s) => `“${s.length > 90 ? s.slice(0, 89) + "…" : s}”`);
  return shown.join("; ") + (items.length > max ? ` (+${items.length - max} more)` : "");
}
