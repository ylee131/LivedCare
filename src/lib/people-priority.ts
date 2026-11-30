/**
 * "People I might ask first" — presentation only.
 *
 * Keeps every role mapping, but surfaces 2–3 roles first so patients aren't
 * handed seven names at once. Roles are picked greedily to cover the most
 * DIFFERENT concerns, weighting concerns the patient stated (2) above
 * possible / needs-clarification ones (1). Ties keep the fixed-table order.
 * This never implies the role is definitely right or that a clinic has it.
 */
import { CATEGORIES, type CategoryId } from "./categories";

export interface PersonForPriority {
  role: string;
  categories: string[]; // category labels, as produced by buildPersonnel
}

export interface IssueWeight {
  category: string;
  certainty: string;
}

export const MAX_FIRST_PEOPLE = 3;

export function prioritizePeople<P extends PersonForPriority>(people: P[], issues: IssueWeight[]): { first: P[]; more: P[] } {
  if (people.length <= MAX_FIRST_PEOPLE) return { first: people, more: [] };

  const weightByLabel = new Map<string, number>();
  for (const i of issues) {
    const label = CATEGORIES[i.category as CategoryId]?.label;
    if (!label) continue;
    const w = i.certainty === "PATIENT_STATED" ? 2 : 1;
    weightByLabel.set(label, Math.max(weightByLabel.get(label) ?? 0, w));
  }
  const total = (p: P) => p.categories.reduce((n, c) => n + (weightByLabel.get(c) ?? 0), 0);

  const covered = new Set<string>();
  const first: P[] = [];
  const remaining = [...people];
  while (first.length < MAX_FIRST_PEOPLE && remaining.length) {
    let bestIdx = 0;
    let best = -1;
    let bestTotal = -1;
    remaining.forEach((p, idx) => {
      const gain = p.categories.filter((c) => !covered.has(c)).reduce((n, c) => n + (weightByLabel.get(c) ?? 0), 0);
      const t = total(p);
      if (gain > best || (gain === best && t > bestTotal)) {
        best = gain;
        bestTotal = t;
        bestIdx = idx;
      }
    });
    const [pick] = remaining.splice(bestIdx, 1);
    pick.categories.forEach((c) => covered.add(c));
    first.push(pick);
  }
  const firstSet = new Set(first);
  return { first, more: people.filter((p) => !firstSet.has(p)) };
}
