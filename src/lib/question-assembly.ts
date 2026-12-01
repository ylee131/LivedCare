/**
 * Builds the patient's question list from the guarded analysis plus the ideas
 * the patient picked. Pure and deterministic; used by the results page and tests.
 */
import { dedupeQuestions, includedByDefault, prioritizeQuestions } from "./question-priority";
import type { AnalysisResult, CareTeamQuestion } from "./schema";

export interface ListedQuestion extends CareTeamQuestion {
  origin: "core" | "support";
}

export const NOT_SURE = "__not_sure__";

/** Questions from the patient's "what would make this workable" picks, in pick order. */
export function buildSupportQuestions(
  result: Pick<AnalysisResult, "issues" | "steps">,
  picks: Record<string, string[]>,
): ListedQuestion[] {
  const stepById = new Map(result.steps.map((s) => [s.id, s]));
  const out: ListedQuestion[] = [];
  for (const issue of result.issues) {
    for (const label of picks[issue.id] ?? []) {
      if (label === NOT_SURE) {
        const step = stepById.get(issue.connectedStepIds[0] ?? "");
        out.push({
          id: `s-${issue.id}-unsure`,
          origin: "support",
          relatedIssueIds: [issue.id],
          text: step
            ? `I'm not sure what would make “${step.action.replace(/[.]$/, "")}” easier for me. Who could help me figure it out?`
            : `I'm not sure what would help with ${issue.title.toLowerCase()}. Who could help me figure it out?`,
        });
        continue;
      }
      const sc = issue.supportConditions.find((c) => c.label === label);
      if (sc) out.push({ id: `s-${issue.id}-${label}`, origin: "support", basis: "patient_choice", relatedIssueIds: [issue.id], text: sc.question });
    }
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Request coverage                                                     */
/* ------------------------------------------------------------------ */

/**
 * The practical requests a question makes. Deliberately narrow: a question with a
 * request this list doesn't recognize is never treated as covered.
 */
const REQUESTS: [string, (t: string) => boolean][] = [
  [
    "other_times",
    (t) =>
      /\b(other|another|different|alternative|more|earlier|later) (appointment |visit |clinic )?(times?|slots?|days?|hours|appointments?|openings?)\b/.test(t) ||
      /\b(evenings?|weekends?|saturdays?|sundays?|early[- ]morning|before work|after work)\b/.test(t) ||
      /\bwait ?list\b|\breschedul\w*/.test(t),
  ],
  ["remote_visit", (t) => /\b(video|telehealth|virtual|phone (visit|appointment|call))\b/.test(t)],
  ["ride_help", (t) => /\b(rides?|car service|transportation (help|services?|assistance|programs?)|medical transportation|access-a-ride|driver)\b/.test(t)],
  ["fare_help", (t) => /\b(fares?|metrocard|transit (costs?|pass(es)?)|travel costs?|transportation costs?)\b/.test(t)],
  ["closer_site", (t) => /\b(closer|nearer|another location|different location)\b/.test(t)],
  [
    "food_plan_fit",
    (t) =>
      /\b(nutrition|diet|meal|eating) plan\b/.test(t) &&
      /\b(foods?|groceries)\b/.test(t) &&
      /\b(able to get|can get|usually get|get from|pantry|available|have access)\b/.test(t),
  ],
  ["nutrition_specialist", (t) => /\b(dietitian|nutritionist|nutrition specialist)\b/.test(t)],
  ["food_resources", (t) => /\b(food (resources?|programs?|assistance|support|banks?|help)|help (getting|paying for) (food|groceries)|snap)\b/.test(t)],
];

/** Clauses that each make their own request ("…, and can I…"). */
function requestClauses(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .split(/;|,\s*and\b|\band (?=(can|could|is|are|do|does|would|will|what|how|when|where|who|should)\b)|\balso\b/)
    .filter((c): c is string => typeof c === "string")
    .map((c) => c.trim())
    .filter((c) => c.split(/\s+/).length > 2);
}

export function questionRequests(text: string): Set<string> {
  const t = text.toLowerCase();
  return new Set(REQUESTS.filter(([, test]) => test(t)).map(([id]) => id));
}

/**
 * True when every request in `q` is already asked by `others`. Every clause of
 * `q` must contain a recognized request; otherwise something would be lost.
 */
export function isCoveredBy(q: string, others: string[]): boolean {
  const clauses = requestClauses(q);
  if (clauses.length === 0 || clauses.some((c) => questionRequests(c).size === 0)) return false;
  const asked = new Set(others.flatMap((o) => [...questionRequests(o)]));
  return [...questionRequests(q)].every((r) => asked.has(r));
}

/**
 * One question per idea. A patient-picked question wins over an AI-written
 * duplicate, and a generated question is left out when the patient's picks for
 * the same concern already ask everything it asks.
 */
export function mergeQuestions(support: ListedQuestion[], core: CareTeamQuestion[]): ListedQuestion[] {
  const merged = dedupeQuestions([...support, ...core.map((q) => ({ ...q, origin: "core" as const }))]);
  return merged.filter((q) => {
    if (q.origin !== "core" || q.relatedIssueIds.length === 0) return true;
    const picks = merged.filter((s) => s.origin === "support" && s.relatedIssueIds.some((id) => q.relatedIssueIds.includes(id)));
    return picks.length === 0 || !isCoveredBy(q.text, picks.map((s) => s.text));
  });
}

/** The full list, its presentation split, and what's included (with the patient's own check/uncheck choices). */
export function assembleQuestions(
  result: Pick<AnalysisResult, "issues" | "steps" | "questions">,
  picks: Record<string, string[]>,
  choices: Record<string, boolean>,
  patientText: string,
) {
  const supportQuestions = buildSupportQuestions(result, picks);
  const all = mergeQuestions(supportQuestions, result.questions);
  const { first, more } = prioritizeQuestions(all, result.issues, patientText);
  const firstIds = new Set(first.map((q) => q.id));
  const isIncluded = (q: ListedQuestion) => choices[q.id] ?? includedByDefault(q, firstIds.has(q.id));
  return { supportQuestions, all, first, more, isIncluded, included: [...first, ...more].filter(isIncluded) };
}
