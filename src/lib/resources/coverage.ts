/**
 * Which concern categories the resource directory can actually help with.
 *
 * Client-safe and deterministic. Used to decide whether to show a contextual
 * "Find … support" link next to a concern, so we never show a dead-end button.
 * Based only on the always-on curated listings; optional live providers
 * (e.g. NYC Open Data) can only add to this, never remove from it.
 */
import type { CategoryId } from "../categories";
import { LOCAL_RESOURCES } from "./verified-local";

/** Concerns usually handled inside the clinic (interpreters, instructions, visit technology), not by community programs. */
export const CLINIC_HANDLED: CategoryId[] = ["understanding_instructions", "language_communication", "technology_telehealth"];

const COVERED = new Set<CategoryId>(LOCAL_RESOURCES.flatMap((r) => r.categories));

export function hasLocalSupport(category: CategoryId): boolean {
  return !CLINIC_HANDLED.includes(category) && COVERED.has(category);
}
