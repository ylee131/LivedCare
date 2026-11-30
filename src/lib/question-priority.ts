/**
 * Question hierarchy for the patient view.
 *
 * Presentation only: this never removes or rewrites a question. It splits the
 * full list into a short "ask first" group and a "more questions" group so a
 * patient isn't handed eight questions at once.
 *
 * Order of priority:
 *  1. Questions tied to a concern the patient stated in their own words, one per
 *     concern type, in the model's order (the prompt asks for importance order).
 *  2. If that gives fewer than 3, other questions from the Care Plan Check.
 *  3. Questions the patient created by picking ideas, up to 5 in total.
 * Everything else goes to "more".
 */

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
const MAX_STATED_PASS = 4;
const MIN_FIRST = 3;

export function prioritizeQuestions<Q extends PrioritizableQuestion>(
  questions: Q[],
  issues: IssueForPriority[],
): { first: Q[]; more: Q[] } {
  const issueById = new Map(issues.map((i) => [i.id, i]));
  const first: Q[] = [];
  const picked = new Set<string>();
  const covered = new Set<string>();
  const take = (q: Q) => {
    first.push(q);
    picked.add(q.id);
  };

  const core = questions.filter((q) => q.origin === "core");
  const support = questions.filter((q) => q.origin === "support");

  // 1. One question per patient-stated concern type.
  for (const q of core) {
    if (first.length >= MAX_STATED_PASS) break;
    const stated = q.relatedIssueIds
      .map((id) => issueById.get(id))
      .filter((i): i is IssueForPriority => !!i && i.certainty === "PATIENT_STATED");
    const newCategory = stated.find((i) => !covered.has(i.category));
    if (!newCategory) continue;
    stated.forEach((i) => covered.add(i.category));
    take(q);
  }

  // 2. Make sure there are at least a few to start with.
  for (const q of core) {
    if (first.length >= MIN_FIRST) break;
    if (!picked.has(q.id)) take(q);
  }

  // 3. The patient's own picks.
  for (const q of support) {
    if (first.length >= MAX_FIRST) break;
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
