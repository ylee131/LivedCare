/**
 * Question hierarchy for the patient view.
 *
 * Presentation only: this never removes or rewrites a question. It splits the
 * full list into a short "ask first" group and a "more questions" group so a
 * patient isn't handed eight questions at once.
 *
 * Patient-led order of priority:
 *  1. Questions the patient created by picking ideas ("What might make this easier?").
 *  2. Questions tied to a concern the patient stated in their own words, one per
 *     concern type, in the model's order.
 *  3. If that gives fewer than 3, other (non-speculative) questions from the check.
 * Questions proposing a specific accommodation the patient never raised (e.g. a
 * work note) are "speculative" and go to "more" unless the patient picked them.
 * Up to 5 "first"; everything else goes to "more". Zero is fine.
 */

/* ------------------------------------------------------------------ */
/* Semantic near-duplicate detection (deterministic)                   */
/* ------------------------------------------------------------------ */

const Q_STOP = new Set(
  "a an the is are am be been there any some other others more my me i we you your our can could would will do does did of to for in on at by with about like or and as it its this that these those so if when what which who how than then just also please each few minutes minute available offer offers have has get may might up".split(" "),
);

/** Words with the same meaning in questions about care logistics. */
const CONCEPTS: [RegExp, string][] = [
  [/^(appointments?|visits?|slots?|follow|followups?)$/, "APPT"],
  [/^(times?|hours?|schedul\w*)$/, "TIME"],
  [/^(early|earlier|morning|mornings)$/, "EARLY"],
  [/^(evening|evenings|later|late|night|nights|after-?work)$/, "LATE"],
  [/^(weekends?|saturdays?|sundays?)$/, "WEEKEND"],
  [/^(virtual|video|telehealth|online|phone)$/, "REMOTE"],
  [/^(cost|costs|price|prices|pay|paying|afford|affordable|expensive|cheaper)$/, "COST"],
  [/^(medication|medications|medicine|medicines|meds|prescription|prescriptions)$/, "MED"],
  [/^(go|going|walk|review|explain)$/, "GO_OVER"],
  [/^(ride|rides|transportation|transport|travel)$/, "RIDE"],
  [/^(steps?|plan|parts?)$/, "STEP"],
];

function stem(w: string): string {
  return w.replace(/(ing|ed|es|s)$/, "");
}

export function questionConcepts(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[^a-z0-9'\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w && !Q_STOP.has(w));
  const out = new Set<string>();
  for (const w of words) {
    const c = CONCEPTS.find(([re]) => re.test(w));
    out.add(c ? c[1] : stem(w));
  }
  out.delete("over");
  out.delete("together");
  return out;
}

/** True when two questions ask essentially the same thing. */
export function areNearDuplicates(a: string, b: string): boolean {
  const A = questionConcepts(a);
  const B = questionConcepts(b);
  if (A.size === 0 || B.size === 0) return false;
  const [small, big] = A.size <= B.size ? [A, B] : [B, A];
  const shared = [...small].filter((x) => big.has(x)).length;
  const union = new Set([...A, ...B]).size;
  return (small.size >= 2 && shared / small.size >= 0.8) || shared / union >= 0.6;
}

/**
 * Keep one question per idea. Preference: a patient-picked question over an
 * AI-written one; otherwise the shorter (clearer) wording. Order is kept.
 */
export function dedupeQuestions<Q extends { text: string; origin?: "core" | "support" }>(questions: Q[]): Q[] {
  const kept: Q[] = [];
  for (const q of questions) {
    const i = kept.findIndex((k) => areNearDuplicates(k.text, q.text));
    if (i === -1) {
      kept.push(q);
      continue;
    }
    const k = kept[i];
    const qWins =
      (q.origin === "support" && k.origin !== "support") ||
      (q.origin === k.origin && q.text.length < k.text.length);
    if (qWins) kept[i] = q;
  }
  return kept;
}

/** A specific accommodation the patient did not raise themselves. */
const SPECULATIVE = /\b(work note|note for (my )?(work|job|employer)|letter (for|to) (my )?(work|job|employer)|excuse|bring (my|a) (daughter|son|child|kid|family|friend|partner|someone))\b/i;

export function isSpeculativeIdea(text: string, patientText: string): boolean {
  const m = text.match(SPECULATIVE);
  if (!m) return false;
  const anchor = m[0].toLowerCase().includes("bring") ? /\b(bring|daughter|son|family|friend|partner)\b/i : /\b(note|letter|excuse)\b/i;
  return !anchor.test(patientText);
}

export interface PrioritizableQuestion {
  id: string;
  relatedIssueIds: string[];
  origin: "core" | "support";
}

export interface IssueForPriority {
  id: string;
  category: string;
  certainty: string;
}

export const MAX_FIRST = 5;
const MIN_FIRST = 3;

export function prioritizeQuestions<Q extends PrioritizableQuestion & { text?: string }>(
  questions: Q[],
  issues: IssueForPriority[],
  patientText = "",
): { first: Q[]; more: Q[] } {
  const issueById = new Map(issues.map((i) => [i.id, i]));
  const first: Q[] = [];
  const picked = new Set<string>();
  const covered = new Set<string>();
  const take = (q: Q) => {
    first.push(q);
    picked.add(q.id);
  };

  const speculative = (q: Q) => q.origin === "core" && !!q.text && isSpeculativeIdea(q.text, patientText);
  const core = questions.filter((q) => q.origin === "core" && !speculative(q));
  const support = questions.filter((q) => q.origin === "support");

  // 1. The patient's own picks come first.
  for (const q of support) {
    if (first.length >= MAX_FIRST) break;
    take(q);
  }

  // 2. One question per patient-stated concern type.
  for (const q of core) {
    if (first.length >= MAX_FIRST) break;
    const stated = q.relatedIssueIds
      .map((id) => issueById.get(id))
      .filter((i): i is IssueForPriority => !!i && i.certainty === "PATIENT_STATED");
    const newCategory = stated.find((i) => !covered.has(i.category));
    if (!newCategory) continue;
    stated.forEach((i) => covered.add(i.category));
    take(q);
  }

  // 3. Make sure there are at least a few to start with (when there are any).
  for (const q of core) {
    if (first.length >= MIN_FIRST) break;
    if (!picked.has(q.id)) take(q);
  }

  return { first, more: questions.filter((q) => !picked.has(q.id)) };
}

/**
 * Whether a question starts out included in the printable summary.
 * "Ask first" questions and anything the patient picked are included;
 * extra suggested questions start unchecked so the summary stays short.
 */
export function includedByDefault(q: PrioritizableQuestion, inFirst: boolean): boolean {
  return inFirst || q.origin === "support";
}
