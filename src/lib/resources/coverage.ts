/**
 * Which concern categories the resource catalog can actually help with.
 *
 * Client-safe and deterministic. Used to decide whether to show a contextual
 * "Find … support" link next to a concern, so we never show a dead-end button.
 * Based only on the always-on catalog; optional live providers (e.g. NYC Open
 * Data) can only add to this, never remove from it.
 */
import { CATEGORY_IDS, routeFor, type CategoryId } from "../categories";
import { hasCatalogSupport } from "./catalog";
import type { SignalId } from "./signals";

/** Concerns usually handled by the care team / clinic workflow, not by community programs. */
export const CLINIC_HANDLED: CategoryId[] = CATEGORY_IDS.filter((c) => routeFor(c) === "care_team");

export function hasLocalSupport(category: CategoryId, signals: readonly SignalId[] = []): boolean {
  return hasCatalogSupport(category, signals);
}
