/**
 * Which concern categories the resource directory can actually help with.
 *
 * Client-safe and deterministic. Used to decide whether to show a contextual
 * "Find … support" link next to a concern, so we never show a dead-end button.
 * Based only on the always-on curated listings; optional live providers
 * (e.g. NYC Open Data) can only add to this, never remove from it.
 */
import { CATEGORY_IDS, routeFor, type CategoryId } from "../categories";
import { PATHWAY_NEEDS } from "./pathways";
import { LOCAL_RESOURCES } from "./verified-local";

/** Concerns usually handled by the care team / clinic workflow, not by community programs. */
export const CLINIC_HANDLED: CategoryId[] = CATEGORY_IDS.filter((c) => routeFor(c) === "care_team");

const COVERED = new Set<CategoryId>([...LOCAL_RESOURCES.flatMap((r) => r.categories), ...PATHWAY_NEEDS]);

export function hasLocalSupport(category: CategoryId): boolean {
  return !CLINIC_HANDLED.includes(category) && COVERED.has(category);
}
