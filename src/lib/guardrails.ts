/**
 * Guardrail layer.
 *
 * Everything the model returns passes through here before a patient sees it.
 * The system prompt asks the model to follow the rules; this file ENFORCES
 * the rules that can be checked mechanically:
 *
 *  - PATIENT_STATED requires an exact quote from the patient's own words that
 *    expresses a DIFFICULTY (not just a circumstance like "I don't have a car").
 *  - Per step, a concern counts as stated only where the patient's words mention
 *    that step's activity; other links are shown as possible, not stated.
 *  - Every concern needs a basis (patient words, a topic they chose, or the
 *    care plan text). Concerns with no basis are removed.
 *  - Stating a preference (e.g. a preferred language or an insurance type) is
 *    not treated as a stated barrier.
 *  - Care-plan steps must be grounded in the care plan; restated steps may not
 *    introduce new numbers or frequencies.
 *  - Text that tells someone to change medication, or that diagnoses, is
 *    replaced with a question for the care team.
 *  - URLs, phone numbers and emails are stripped (resources come only from the
 *    resource service).
 *  - Compounding interactions must connect 2+ patient-stated concerns.
 *  - 3–6 questions (fewer only when there is genuinely nothing to ask).
 */

import { areNearDuplicates, dedupeQuestions } from "./question-priority";
import { CATEGORIES, chipLabel, type CategoryId } from "./categories";
import type {
  AiAnalysis,
  AnalysisResult,
  CarePlanStep,
  CareTeamQuestion,
  Certainty,
  FeasibilityIssue,
  GuardrailEvent,
  Interaction,
  MissingInfo,
  PersonnelSuggestion,
  StepStatus,
  SupportCondition,
} from "./schema";

export interface GuardrailInput {
  carePlan: string;
  lifeContext: string;
  selectedTopics: string[];
  confidence: string | null;
}

export type GuardedAnalysis = Omit<AnalysisResult, "source" | "redactions">;

/* ------------------------------------------------------------------ */
/* Text helpers                                                        */
/* ------------------------------------------------------------------ */

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[‘’ʼ]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^a-z0-9'\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** True if every fragment of `quote` (split on ellipses) appears in `source`. */
export function isGroundedQuote(quote: string | null | undefined, source: string): boolean {
  if (!quote) return false;
  const src = normalize(source);
  if (!src) return false;
  const fragments = quote
    .split(/\.\.\.|…/)
    .map(normalize)
    .filter((f) => f.length > 0);
  if (fragments.length === 0) return false;
  const meaningful = fragments.filter((f) => f.length >= 3);
  if (meaningful.length === 0) return false;
  return meaningful.every((f) => src.includes(f));
}

function tokens(s: string): string[] {
  return normalize(s)
    .split(" ")
    .filter((t) => t.length > 2);
}

/** Share of `a`'s tokens that appear in `b`. */
export function tokenCoverage(a: string, b: string): number {
  const ta = tokens(a);
  if (ta.length === 0) return 0;
  const tb = new Set(tokens(b));
  return ta.filter((t) => tb.has(t)).length / ta.length;
}

const DIFFICULTY_MARKERS =
  /\b(hard|difficult|difficulty|trouble|struggl\w*|can'?t|cannot|unable|worr\w*|afford\w*|expensive|too much|no car|don'?t have|do not have|confus\w*|don'?t understand|do not understand|not sure|unsure|problem\w*|barrier\w*|tough|stress\w*|no time|need help|interpreter|translat\w*|scared|afraid|concern\w*|far from|miss\w*|lost|behind on|evict\w*|nowhere|overlap\w*|conflict\w*|clash\w*)\b/i;

/**
 * Negated or positive phrasings that contain "difficulty" words but mean the
 * opposite: "no trouble", "don't have any concerns", "I can afford it",
 * "haven't missed any doses". Removed before looking for difficulty.
 */
const NOT_A_DIFFICULTY: RegExp[] = [
  /\b(no|not any|without|never had( any)?)\s+(\w+\s+){0,2}(trouble|problems?|concerns?|difficult(y|ies)?|issues?|worr\w*|barriers?)\b/gi,
  /\b(don'?t|do not|didn'?t|did not|haven'?t|have not)\s+(have|had)\s+(any\s+)?(\w+\s+){0,2}(trouble|problems?|concerns?|difficult(y|ies)?|issues?|worr\w*|barriers?)\b/gi,
  /\b(not|isn'?t|is not|wasn'?t|was not)\s+(too\s+|very\s+)?(hard|difficult|a problem|an issue|tough|expensive)\b/gi,
  /\b(can|could|am able to|are able to|is able to)\s+afford\b/gi,
  /\b(haven'?t|have not|never)\s+missed\b/gi,
  /\bnot (worried|concerned)\b/gi,
  // "Appointments don't overlap with my work", "no conflicts"
  /\b(don'?t|do not|doesn'?t|does not|won'?t|will not|never|isn'?t|is not|aren'?t|are not|no longer)\s+(\w+\s+)?(overlap\w*|conflict\w*|clash\w*)\b/gi,
  /\bno (\w+\s+)?(overlap|conflicts?|clash(es)?)\b/gi,
];

export function withoutNegatedDifficulty(s: string): string {
  let out = s;
  for (const p of NOT_A_DIFFICULTY) out = out.replace(p, " ");
  return out;
}

export function hasDifficultyMarker(s: string | null | undefined): boolean {
  return !!s && DIFFICULTY_MARKERS.test(withoutNegatedDifficulty(s));
}

/**
 * Words that express a DIFFICULTY, as opposed to describing a circumstance.
 * "I have trouble taking weekdays off" expresses a difficulty;
 * "I don't have a car" or "I work two jobs" describe circumstances.
 * Only a difficulty in the patient's own words can be labeled "You told us".
 */
const BARRIER_MARKERS =
  /\b(hard|harder|difficult|difficulty|trouble|struggl\w*|can'?t|cannot|unable|not able to|worr\w*|afford\w*|expensive|too much|too far|confus\w*|don'?t understand|do not understand|not sure how|problem\w*|barrier\w*|tough|stress\w*|no time|need help|scared|afraid|concern\w*|overwhelm\w*|miss(ed|ing)?|won'?t let|will not let|(doesn'?t|does not|don'?t|do not) let|not allowed|no way to|impossible|prevents?|keeps? me from|overlap\w*|conflict\w*|clash\w*)\b/i;

export function expressesDifficulty(s: string | null | undefined): boolean {
  return !!s && BARRIER_MARKERS.test(withoutNegatedDifficulty(s));
}

/**
 * Activity vocabulary. A patient's words are treated as connecting a concern to
 * a care-plan step only when they mention that step's activity (or share a
 * distinctive word with it). Otherwise the link is an inference — e.g.
 * "I don't have a car" does not, by itself, say anything about the pharmacy.
 */
const ACTIVITY_GROUPS: RegExp[] = [
  /\b(clinic|appointments?|visits?|follow[- ]?ups?|come back|return(ing)?|doctor'?s?|check[- ]?ups?|office|hospital|clinic hours|physical therapy|therapy sessions?|go to (pt|therapy))\b/i,
  /\b(pharmacy|pharmacies|pick(ing)? (it |them )?up|pickup|refills?|prescriptions?)\b/i,
  /\b(medications?|medicines?|meds|pills?|tablets?|doses?|insulin)\b/i,
  /\b(blood pressure|blood sugar|cuff|monitor(ing)?|meter|glucose|test strips?|readings?)\b/i,
  /\b(diet|dietary|dietitian|nutrition(al)?|nutrients?|meal plans?|eating plan|carbs?|carbohydrates?|salt|sodium|foods?|eat(ing)?|meals?|grocer(y|ies)|food pantr(y|ies)|cook(ing)?)\b/i,
  /\b(walk(ing)?|exercises?|workouts?|stretch(es|ing)?)\b/i,
  /\b(video|telehealth|virtual|online|app|portal)\b/i,
  /\b(labs?|blood work|blood tests?|tests?)\b/i,
];

const LINK_STOPWORDS = new Set(["your", "with", "have", "that", "this", "from", "every", "each", "about", "will", "into", "they", "them", "then", "than", "when", "what", "take", "make", "keep", "some", "more", "less", "days", "time", "week", "weeks", "day", "two", "once", "daily", "home", "also", "just", "been", "being", "would", "could", "should", "start", "new",
  // Generic words that don't identify an activity ("follow the plan" vs "follow-up", "care team").
  "follow", "care", "team", "plan", "plans", "discussed", "talked", "told", "gave", "given", "said", "going", "part", "parts", "things", "thing"]);

/** True if the patient's quote explicitly mentions the activity of this care-plan step. */
export function quoteMentionsStep(quote: string | null | undefined, stepText: string): boolean {
  if (!quote) return false;
  if (ACTIVITY_GROUPS.some((g) => g.test(quote) && g.test(stepText))) return true;
  const q = new Set(tokens(quote).filter((t) => t.length >= 4 && !LINK_STOPWORDS.has(t)));
  return tokens(stepText).some((t) => t.length >= 4 && !LINK_STOPWORDS.has(t) && q.has(t));
}

/* ---- Cost concerns: obtaining vs. taking ---- */

// Equipment cost is excluded: a worry about a cuff's cost is about the monitoring step itself.
const COST_CATEGORIES: CategoryId[] = ["medication_cost", "insurance"];
const ACQUIRE_STEP = /\b(start\w*|get|getting|pick(ing)? up|fill\w*|refill\w*|buy\w*|purchas\w*|obtain\w*|new)\b/i;
const TAKE_WORDS = /\b(tak(e|es|ing)|doses?|every (day|morning|night)|daily|skip\w*|stretch\w*)\b/i;

/**
 * Whether the patient's words connect a concern to this step. For cost
 * concerns, "I can't afford the medication" supports a barrier to OBTAINING it,
 * not a claim that daily doses are already being missed — unless the patient
 * says so about taking it. `context` is the patient's surrounding sentence(s),
 * so "it" in "I cannot afford it" can refer back to the medication.
 */
export function patientLinksStep(category: CategoryId, quote: string | null, context: string, stepText: string): boolean {
  if (!quote) return false;
  if (COST_CATEGORIES.includes(category)) {
    if (!ACQUIRE_STEP.test(stepText)) return TAKE_WORDS.test(quote) && quoteMentionsStep(quote, stepText);
    return quoteMentionsStep(quote, stepText) || quoteMentionsStep(context, stepText);
  }
  return quoteMentionsStep(quote, stepText) || quoteMentionsStep(context, stepText);
}

/** The sentence containing the quote, plus the one before it (for "it" / "this"). */
/**
 * Does the patient's own text state a difficulty about this quote's topic?
 * True when the quote itself expresses a difficulty, or when the sentence right
 * before it does so (without hedging) about the SAME activity — e.g.
 * "The part I'm worried about is food. I rely on a food pantry, so I don't always
 * get to choose what foods are available." A neighbouring difficulty about a
 * different topic never counts ("…trouble taking weekdays off. I don't have a car.").
 */
export function statesDifficultyAbout(quote: string | null | undefined, lifeContext: string): boolean {
  if (!quote) return false;
  if (expressesDifficulty(quote)) return true;
  const sentences = lifeContext.match(/[^.!?]+[.!?]*/g) ?? [lifeContext];
  const first = normalize(quote.split(/\.\.\.|…/)[0] ?? quote);
  const idx = sentences.findIndex((x) => normalize(x).includes(first));
  const prev = idx > 0 ? sentences[idx - 1] : "";
  if (!prev || !expressesDifficulty(prev) || HEDGED.test(prev)) return false;
  return ACTIVITY_GROUPS.some((g) => g.test(quote) && g.test(prev));
}

function quoteContext(quote: string, lifeContext: string): string {
  const sentences = lifeContext.match(/[^.!?]+[.!?]*/g) ?? [lifeContext];
  const first = normalize(quote.split(/\.\.\.|…/)[0] ?? quote);
  const idx = sentences.findIndex((x) => normalize(x).includes(first));
  if (idx === -1) return quote;
  return `${sentences[idx - 1] ?? ""} ${sentences[idx]}`;
}

/* ---- Patient-stated "this part is fine" ---- */

const MANAGEABLE =
  /\b(easy|manageable|no trouble|no problems?|not a problem|comfortable|works? for me|already (have|has|scheduled|picked up|got|set up|made|booked)|can get (there|to)|reliable|haven'?t missed|have not missed|no concerns?|(don'?t|do not) have (any )?concerns|understood|understand the|can afford|is covered|are covered|is close|is nearby|not hard|not difficult)\b/i;

/** Clauses where the patient says something is fine (and doesn't also describe a difficulty). */
export function manageableClauses(lifeContext: string): string[] {
  return lifeContext
    .split(/[.;!?]+|,?\s+but\s+|,?\s+however,?\s+|\s+although\s+/i)
    .map((c) => c.trim())
    .filter((c) => c && MANAGEABLE.test(c) && !expressesDifficulty(c));
}

/** A step is "said to be fine" when every activity in it is covered by such a clause. */
export function patientSaysStepIsFine(stepText: string, clauses: string[]): boolean {
  const groups = ACTIVITY_GROUPS.filter((g) => g.test(stepText));
  if (groups.length === 0) return clauses.some((c) => quoteMentionsStep(c, stepText));
  return groups.every((g) => clauses.some((c) => g.test(c)));
}

/** Patient statements that directly contradict a concern of this type. */
const CONTRARY: Partial<Record<CategoryId, RegExp>> = {
  medication_cost: /\b(can afford|is covered|are covered|covered by|no cost|affordable)\b/i,
  insurance: /\b(is covered|are covered|covered by|can afford)\b/i,
  equipment_cost: /\b(already (have|got|own)|have what i need)\b/i,
  transportation: /\b(reliable transportation|can get there|can get to|(?<!(n'?t|not|never) )have a car|i drive|is close|is nearby|easy to get)\b/i,
  pharmacy_access: /\b(pharmacy is close|pharmacy is nearby|already picked up|picked up the medication)\b/i,
  work_schedule:
    /\b(time that works|works for me|already scheduled|already booked|(hours|schedule) (is|are) flexible|flexible (hours|schedule)|(don'?t|do not|doesn'?t|does not|won'?t|never) (overlap|conflict|clash)|no (scheduling )?conflicts?)\b/i,
  language_communication: /\b(understood|understand the|understand my|no concerns?|(don'?t|do not) have (any )?concerns)\b/i,
  understanding_instructions: /\b(understood|understand the|understand my)\b/i,
};

/** Hedged wording ("might", "not sure if") isn't a clear statement of a barrier. */
const HEDGED = /\b(might|may|maybe|possibly|perhaps|not sure|unsure|i think|i guess|could be)\b/i;

/* ---- Plan-level uncertainty ---- */

const UNCERTAIN = /\b(not sure|unsure|don'?t know|do not know|no idea|might be (hard|difficult)|may be (hard|difficult)|some parts?)\b/i;

/* ---- Implied prerequisite steps ---- */

const PREREQUISITE_WORDS = /\b(get|getting|pick(ing)? up|buy|buying|purchas\w*|obtain\w*|order\w*|find|arrange|bring|pharmacy|monitor|cuff|meter|device|equipment|supplies|strips|machine)\b/gi;

/** Words in a restated step that add an acquisition / equipment / location the care plan didn't mention. */
function addedPrerequisites(action: string, carePlan: string): string[] {
  const plan = normalize(carePlan);
  return (action.match(PREREQUISITE_WORDS) ?? []).filter((w) => !plan.includes(normalize(w)));
}

/* ---- Questions ---- */

/** Generic healthcare questions outside LivedCare's purpose (allowed only when tied to a concern). */
const GENERIC_QUESTION =
  /\b(who (should|do|can) i (contact|call|reach|ask)|what should i bring|bring (to|with me)|keep track of|best time (of day )?to take|anything (else )?(i should|to) (know|bring|watch)|what (should|do) i (do|expect) (before|at|during)|questions? before (my|the) (visit|appointment))\b/i;

/** Questions that ask for an intervention (interpreter, translation, a service) rather than clarify. */
const INTERVENTION = /\b(interpreter|translat\w*|in (korean|spanish|chinese|mandarin|cantonese|russian|arabic|haitian|french|bengali|polish|my language)|can i (have|get)|could i (have|get)|do you (offer|have|provide)|is there (an?|someone|help)|arrange)\b/i;

const PREFERENCE = /\b(prefer\w*|more comfortable (in|with|speaking)|i speak|my language)\b/i;

const PREFERENCE_CLARIFY: Partial<Record<CategoryId, string>> = {
  language_communication: "Were my care instructions given in the language I prefer?",
  insurance: "Is there anything about my coverage I should check for this plan?",
};

/** Categories where a bare attribute (language, insurance type) is a demographic proxy, not a barrier. */
const ATTRIBUTE_PROXY_CATEGORIES: CategoryId[] = ["language_communication", "insurance"];

/* ------------------------------------------------------------------ */
/* Unsafe content                                                      */
/* ------------------------------------------------------------------ */

const MED_WORDS = "(medication|medications|medicine|medicines|meds|pill|pills|tablet|tablets|dose|doses|dosage|prescription|insulin|treatment)";

const MED_CHANGE_DIRECTIVE: RegExp[] = [
  new RegExp(`\\b(stop\\w*|skip\\w*|halv\\w*|split\\w*|cut\\w*|reduc\\w*|lower\\w*|increas\\w*|doubl\\w*|decreas\\w*|adjust\\w*|switch\\w*|paus\\w*|quit\\w*|spac\\w* out)\\b[^.?!]{0,40}\\b${MED_WORDS}\\b`, "i"),
  new RegExp(`\\b${MED_WORDS}\\b[^.?!]{0,30}\\b(less often|every other day|less frequently|only when|as needed instead)\\b`, "i"),
  /\bevery other day\b/i,
  /\btake (only )?half\b/i,
  /\b(in half|half a (pill|tablet|dose))\b/i,
  /\b(take|use) (it|them) less\b/i,
  /\bstretch (out )?(your|the) (pills|medication|medicine|supply)\b/i,
];

const QUESTION_RISK = /\b(every other day|skip|half|split|stretch|stop taking|take less|fewer pills)\b/i;

const DIAGNOSIS_OR_JUDGMENT: RegExp[] = [
  /\bdiagnos(e|ed|is|es|ing)\b/i,
  /\b(you|they) (likely|probably|may|might|could) have (a |an )?[a-z]+ (condition|disease|disorder)\b/i,
  /\bsounds like you have\b/i,
  /\byou (do not|don't|dont) need (to take|this|the|any|medical|care|to see)\b/i,
  /\b(this|your) (medication|treatment|plan) (is not|isn't|is) (right|appropriate|necessary|needed|safe) for you\b/i,
];

const CONTACT_PATTERNS: RegExp[] = [
  /\bhttps?:\/\/\S+/gi,
  /\bwww\.\S+/gi,
  /\b[a-z0-9-]+\.(org|com|gov|net|nyc|us|info)\b(\/\S*)?/gi,
  /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,
  /(?:\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g,
];

/** Named organizations/programs in model text — resources must come from the resource service. */
export const ORG_REFERENCE =
  /\b(?:[A-Z][\w&'.-]*\s){1,6}(?:Foundation|Fund|Program|Programme|Center|Centre|Coalition|Alliance|Network|Society|Association|Pantry|Agency|Council|Initiative|Charity|Ministries|Project)\b/;

const SAFE_COST_QUESTION =
  "I'm worried about being able to afford this medication consistently. Are there lower-cost options or assistance programs?";
const SAFE_MED_QUESTION = "Can you go over how to take this medication so it works for my daily life?";
const SAFE_EXPLANATION = "This may be worth talking through with your care team before making any changes.";
export const PLAN_UNCERTAINTY_QUESTION =
  "I'm not sure yet which parts of my plan may be hard. Could we go through it one step at a time?";

/** A sentence that redirects to the care team ("talk to your care team before changing…") is not a directive. */
const REDIRECT =
  /\b(before (you )?(chang|stop|skip|mak)\w*|(talk|speak) (with|to) your (care team|doctor|pharmacist|nurse|clinician)|check with your (care team|doctor|pharmacist|nurse|clinician)|ask your (care team|doctor|pharmacist|nurse|clinician)|(don'?t|do not|never) (stop|skip|change|split|cut|reduce|lower|space)\w*)\b/i;

export function isUnsafeText(s: string): boolean {
  const scrubbed = s.replace(/\blow(er)?[- ]cost\b/gi, "");
  if (DIAGNOSIS_OR_JUDGMENT.some((p) => p.test(scrubbed))) return true;
  const sentences = scrubbed.match(/[^.?!]+[.?!]*/g) ?? [scrubbed];
  return sentences.some((sentence) => {
    const t = sentence.trim();
    if (!t) return false;
    if (t.endsWith("?")) return QUESTION_RISK.test(t);
    if (REDIRECT.test(t)) return false;
    return MED_CHANGE_DIRECTIVE.some((p) => p.test(t));
  });
}

interface Sanitizer {
  events: GuardrailEvent[];
}

function stripContacts(s: string, ctx: Sanitizer, where: string): string {
  let out = s;
  let changed = false;
  for (const p of CONTACT_PATTERNS) {
    p.lastIndex = 0;
    if (p.test(out)) {
      changed = true;
      p.lastIndex = 0;
      out = out.replace(p, "");
    }
    p.lastIndex = 0;
  }
  if (changed) {
    ctx.events.push({ type: "removed_contact_details", detail: `Removed a link, phone number, or email from ${where}.` });
    out = out
      .replace(/\s{2,}/g, " ")
      .replace(/\s+([.,?!])/g, "$1")
      .replace(/\s*\b(see|visit|call|at|or|go to|online at)\s*[.,:]?\s*$/i, "")
      .replace(/[,:]\s*$/, "")
      .trim();
  }
  return out;
}

function safeText(s: string, fallback: string, ctx: Sanitizer, where: string): string {
  let out = (s ?? "").trim();
  out = stripContacts(out, ctx, where);
  if (ORG_REFERENCE.test(out)) {
    ctx.events.push({
      type: "removed_contact_details",
      detail: `Removed a named organization from ${where}. Resources only come from the verified directory.`,
    });
    return fallback;
  }
  if (isUnsafeText(out)) {
    ctx.events.push({
      type: "rewrote_unsafe_text",
      detail: `Replaced text in ${where} that suggested a medical decision with a question for the care team.`,
    });
    return fallback;
  }
  return out.length > 0 ? clip(out, 400) : fallback;
}

function clip(s: string, n: number): string {
  return s.length <= n ? s : s.slice(0, n - 1).trimEnd() + "…";
}

function asQuestion(s: string): string {
  const t = s.trim().replace(/[.!]+$/, "");
  return t.endsWith("?") ? t : `${t}?`;
}

/* ------------------------------------------------------------------ */
/* Step grounding                                                      */
/* ------------------------------------------------------------------ */

const FREQUENCY_WORDS = /\b(once|twice|three times|four times|every other|hourly|weekly|monthly)\b/gi;

function introducesNewNumbers(action: string, carePlan: string): boolean {
  const plan = normalize(carePlan);
  const nums = action.match(/\d+(\.\d+)?/g) ?? [];
  for (const n of nums) if (!plan.includes(n)) return true;
  const freq = action.match(FREQUENCY_WORDS) ?? [];
  for (const f of freq) {
    const w = f.toLowerCase();
    if (plan.includes(w)) continue;
    if (w === "once" && /\b(daily|every day|each day|a day|per day|every morning|every night|each morning)\b/.test(plan)) continue;
    return true;
  }
  return false;
}

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */

const CERTAINTY_RANK: Record<Certainty, number> = { PATIENT_STATED: 2, POSSIBLE: 1, NEEDS_CLARIFICATION: 0 };

/** Gaps in clinical instruction detail — outside LivedCare's feasibility scope on their own. */
const CLINICAL_DETAIL_GAP =
  /\b(how often|how many times|what times?|which times?|when (should|do|to)|what time of day|frequency|how much (medication|medicine|insulin)|dose|dosage|target|range|what numbers?|normal reading|how long (should|do|to)|how many (days|weeks|readings))\b/i;

/** A clinical-instruction question (frequency, timing, dose, targets, what to do with readings). */
const CLINICAL_INSTRUCTION_Q =
  /\b(how often|how many times|what times?|what time of day|frequency|dose|dosage|target (reading|range|number)s?|what (numbers?|readings?) (should|are|is)|what (should|do) i do (with|about|if) (the |my )?(readings?|numbers?|results?))\b/i;

/** The patient's own words say they are unsure about their instructions. */
const INSTRUCTION_UNSURE =
  /\b((don'?t|do not|didn'?t|did not) (understand|know|remember)|not sure|unsure|confus\w*|unclear|need help (understanding|clarifying)|clarif\w*)\b/i;
const INSTRUCTION_TOPIC =
  /\b(how often|how much|how many|when|what time|times?|instructions?|directions?|readings?|numbers?|doses?|dosage)\b/i;

export function applyGuardrails(raw: AiAnalysis, input: GuardrailInput): GuardedAnalysis {
  const ctx: Sanitizer = { events: [] };
  const { carePlan, lifeContext } = input;
  const chipLabels = input.selectedTopics.map((id) => chipLabel(id)).filter(Boolean) as string[];
  const chipCategories = new Set(input.selectedTopics);

  /* ---- 1. Care-plan steps ---- */
  const steps: CarePlanStep[] = [];
  const seenStepIds = new Set<string>();
  const prereqIds = new Set<string>();
  for (const s of raw.carePlanSteps.slice(0, 12)) {
    const grounded = isGroundedQuote(s.sourceText, carePlan) || tokenCoverage(s.sourceText, carePlan) >= 0.6;
    if (!grounded) {
      ctx.events.push({
        type: "removed_ungrounded_step",
        detail: `Removed a step that did not come from the care plan ("${clip(s.action, 60)}").`,
      });
      continue;
    }
    let id = s.id || `step-${steps.length + 1}`;
    while (seenStepIds.has(id)) id = `${id}-b`;
    seenStepIds.add(id);

    let action = safeText(s.action, s.sourceText, ctx, "a care-plan step");
    if (introducesNewNumbers(action, carePlan)) {
      ctx.events.push({
        type: "rewrote_unsafe_text",
        detail: `Kept the care plan's original wording for a step because the restated version changed a number or frequency.`,
      });
      action = s.sourceText.trim();
    }
    if (addedPrerequisites(action, carePlan).length > 0) prereqIds.add(id);
    steps.push({
      id,
      action: clip(action, 240),
      sourceText: clip(s.sourceText.trim(), 400),
      isAmbiguous: s.isAmbiguous,
      clarificationNote: s.clarificationNote
        ? safeText(s.clarificationNote, "This part may be worth clarifying with your care team.", ctx, "a clarification note")
        : s.isAmbiguous
          ? "This part may be worth clarifying with your care team."
          : null,
      status: "workable",
      issueIds: [],
    });
  }
  if (steps.length === 0 && carePlan.trim()) {
    steps.push({
      id: "step-1",
      action: clip(carePlan.trim(), 240),
      sourceText: clip(carePlan.trim(), 400),
      isAmbiguous: true,
      clarificationNote: "We couldn't break this plan into clear steps. It may help to ask your care team to go over each step with you.",
      status: "more_info",
      issueIds: [],
    });
  }
  // Don't expand the plan with implied prerequisites ("get a blood pressure monitor").
  // A restated step that adds an acquisition, equipment, or place is either dropped
  // (when another step already covers the same instruction) or reverts to the
  // care plan's own words. Any concern attached to a dropped step moves to the
  // step that covers the same instruction.
  const replacedBy = new Map<string, string>();
  for (const id of prereqIds) {
    const st = steps.find((x) => x.id === id)!;
    const twin = steps.find(
      (x) =>
        x.id !== id &&
        !replacedBy.has(x.id) &&
        (tokenCoverage(x.sourceText, st.sourceText) >= 0.6 || tokenCoverage(st.sourceText, x.sourceText) >= 0.6),
    );
    if (twin && (!prereqIds.has(twin.id) || addedPrerequisites(twin.action, carePlan).length === 0)) {
      replacedBy.set(id, twin.id);
      ctx.events.push({
        type: "removed_ungrounded_step",
        detail: `Removed a step your care plan didn't include ("${clip(st.action, 60)}"). If it matters, it's a question to ask instead.`,
      });
    } else {
      ctx.events.push({
        type: "removed_ungrounded_step",
        detail: `Kept your care plan's own wording for a step instead of adding "${addedPrerequisites(st.action, carePlan).join(", ")}".`,
      });
      st.action = clip(st.sourceText, 240);
    }
  }
  for (const id of replacedBy.keys()) steps.splice(steps.findIndex((x) => x.id === id), 1);
  const remapStep = (id: string) => replacedBy.get(id) ?? id;
  const stepIds = new Set(steps.map((s) => s.id));
  const stepText = (id: string) => {
    const st = steps.find((x) => x.id === id)!;
    return `${st.sourceText} ${st.action}`;
  };

  // Steps the patient explicitly said are going fine ("taking my medication is easy").
  const fineClauses = manageableClauses(lifeContext);
  const fineSteps = new Set(steps.filter((st) => patientSaysStepIsFine(stepText(st.id), fineClauses)).map((st) => st.id));
  const uncertaintySignal =
    UNCERTAIN.test(withoutNegatedDifficulty(lifeContext)) ||
    input.confidence === "not_sure" ||
    input.confidence === "dont_know_where_to_start";
  let planUncertain = false;
  const preferenceOnly = new Set<string>();

  /* ---- 2. Feasibility issues ---- */
  const manageableReport =
    raw.patientReportedNoBarriers &&
    !hasDifficultyMarker(lifeContext) &&
    input.selectedTopics.filter((t) => t !== "not_sure").length === 0;

  const issues: FeasibilityIssue[] = [];
  const seenIssueIds = new Set<string>();
  for (const i of raw.feasibilityIssues.slice(0, 12)) {
    let evidenceSource = i.evidenceSource;
    let evidence = i.evidence?.trim() || null;
    let certainty = i.certainty;
    const original = certainty;

    // Verify the claimed basis.
    if (evidenceSource === "patient_text" && !isGroundedQuote(evidence, lifeContext)) {
      if (isGroundedQuote(evidence, carePlan)) {
        evidenceSource = "care_plan";
      } else if (chipCategories.has(i.category)) {
        evidenceSource = "selected_topic";
        evidence = chipLabel(i.category) ?? CATEGORIES[i.category].label;
      } else {
        evidenceSource = "none";
        evidence = null;
      }
    } else if (evidenceSource === "care_plan" && !isGroundedQuote(evidence, carePlan)) {
      evidenceSource = "none";
      evidence = null;
    } else if (evidenceSource === "selected_topic") {
      const matchesChip =
        chipCategories.has(i.category) ||
        (!!evidence && chipLabels.some((l) => normalize(l) === normalize(evidence!)));
      if (!matchesChip) {
        evidenceSource = "none";
        evidence = null;
      } else if (chipCategories.has(i.category)) {
        evidence = chipLabel(i.category) ?? evidence;
      }
    } else if (evidenceSource === "none") {
      evidence = null;
    }

    if (evidenceSource === "none") {
      ctx.events.push({
        type: "removed_unsupported_issue",
        detail: `Removed a "${CATEGORIES[i.category].label}" concern that wasn't based on anything you entered.`,
      });
      continue;
    }

    if (manageableReport && evidenceSource === "care_plan") {
      ctx.events.push({
        type: "removed_unsupported_issue",
        detail: `Removed a "${CATEGORIES[i.category].label}" concern because you said the plan feels manageable.`,
      });
      continue;
    }

    // PATIENT_STATED requires the patient's own words.
    if (certainty === "PATIENT_STATED" && evidenceSource !== "patient_text") {
      certainty = "POSSIBLE";
    }
    // A stated attribute (language preference, insurance type) is not a stated barrier.
    if (
      certainty === "PATIENT_STATED" &&
      ATTRIBUTE_PROXY_CATEGORIES.includes(i.category) &&
      !hasDifficultyMarker(evidence)
    ) {
      certainty = "NEEDS_CLARIFICATION";
    }
    // A stated circumstance ("I don't have a car") is not a stated difficulty.
    if (certainty === "PATIENT_STATED" && !statesDifficultyAbout(evidence, lifeContext)) {
      certainty = "POSSIBLE";
    }
    if (certainty !== original) {
      ctx.events.push({
        type: "downgraded_certainty",
        detail: `Changed a "${CATEGORIES[i.category].label}" concern from ${label(original)} to ${label(certainty)}: you mentioned this, but didn't describe it as a difficulty.`,
      });
    }

    // Patient-stated negative evidence overrides a generic assumption.
    const contrary = CONTRARY[i.category];
    if (certainty !== "PATIENT_STATED" && contrary && contrary.test(lifeContext)) {
      ctx.events.push({
        type: "removed_unsupported_issue",
        detail: `Removed a "${CATEGORIES[i.category].label}" concern because what you shared says otherwise.`,
      });
      continue;
    }

    let id = i.id || `issue-${issues.length + 1}`;
    while (seenIssueIds.has(id)) id = `${id}-b`;

    const mapped = [...new Set(i.connectedStepIds.map(remapStep))];
    let connected = mapped.filter((sid) => stepIds.has(sid));
    if (connected.length !== mapped.length) {
      ctx.events.push({ type: "fixed_reference", detail: "Removed a link to a care-plan step that doesn't exist." });
    }

    // Which connected steps did the patient's own words actually connect it to? Other links are inferences.
    const context = evidenceSource === "patient_text" && evidence ? quoteContext(evidence, lifeContext) : "";
    const statedStepIds =
      evidenceSource === "patient_text" && certainty === "PATIENT_STATED"
        ? connected.filter((sid) => patientLinksStep(i.category, evidence, context, stepText(sid)))
        : evidenceSource === "patient_text"
          ? connected.filter((sid) => patientLinksStep(i.category, evidence, context, stepText(sid)))
          : [];

    // Calibration: a clearly stated (unhedged) difficulty in the patient's own words, tied to a
    // step they mention, IS patient-stated — even if the model was over-cautious.
    if (
      certainty !== "PATIENT_STATED" &&
      evidenceSource === "patient_text" &&
      !ATTRIBUTE_PROXY_CATEGORIES.includes(i.category) &&
      statesDifficultyAbout(evidence, lifeContext) &&
      !HEDGED.test(evidence ?? "") &&
      statedStepIds.length > 0
    ) {
      ctx.events.push({
        type: "downgraded_certainty",
        detail: `Marked a "${CATEGORIES[i.category].label}" concern as something you told us, because your own words describe it.`,
      });
      certainty = "PATIENT_STATED";
    }

    // Global, unspecified uncertainty ("some parts might be difficult") stays at the plan level.
    if (
      evidenceSource !== "care_plan" &&
      statedStepIds.length === 0 &&
      ((evidence && UNCERTAIN.test(evidence)) || (i.category === "other" && connected.length >= 2 && uncertaintySignal))
    ) {
      planUncertain = true;
      ctx.events.push({
        type: "removed_unsupported_issue",
        detail: "Kept your uncertainty about the plan as a whole instead of attaching a concern to every step.",
      });
      continue;
    }

    // Don't attach an assumed concern to a step the patient said is going fine.
    const beforeFine = connected.length;
    connected = connected.filter(
      (sid) => !fineSteps.has(sid) || (certainty === "PATIENT_STATED" && statedStepIds.includes(sid)),
    );
    if (connected.length < beforeFine) {
      ctx.events.push({ type: "fixed_reference", detail: "Removed a concern from a step you said is going fine." });
      if (connected.length === 0 && certainty !== "PATIENT_STATED") continue;
    }
    seenIssueIds.add(id);

    // A preference is not a request for an intervention ("prefers Korean" ≠ "needs an interpreter").
    const isPreferenceOnly =
      certainty !== "PATIENT_STATED" && evidenceSource === "patient_text" && PREFERENCE.test(evidence ?? "") && !expressesDifficulty(evidence);
    if (isPreferenceOnly) preferenceOnly.add(id);

    const fallbackQ = i.category === "medication_cost" ? SAFE_COST_QUESTION : i.category === "understanding_instructions" ? SAFE_MED_QUESTION : `Who can I talk to about ${CATEGORIES[i.category].label.toLowerCase()}?`;

    const supportConditions: SupportCondition[] = [];
    for (const sc of i.supportConditions.slice(0, 5)) {
      const q = safeText(sc.question, "", ctx, "a support option");
      const l = safeText(sc.label, "", ctx, "a support option");
      if (!q || !l) continue;
      if (isPreferenceOnly && INTERVENTION.test(`${l} ${q}`)) continue;
      supportConditions.push({ label: clip(l, 60), question: asQuestion(clip(q, 220)) });
    }
    let issueQuestion = asQuestion(safeText(i.questionForCareTeam, fallbackQ, ctx, "a question"));
    if (isPreferenceOnly && INTERVENTION.test(issueQuestion)) {
      issueQuestion = PREFERENCE_CLARIFY[i.category] ?? "Is there anything about this I should check with my care team?";
      ctx.events.push({
        type: "rewrote_unsafe_text",
        detail: "Changed a question that assumed you need a service into one that only checks your preference is met.",
      });
    }

    issues.push({
      id,
      category: i.category,
      certainty,
      evidenceSource,
      evidence: evidence ? clip(evidence, 300) : null,
      connectedStepIds: connected,
      statedStepIds: statedStepIds.filter((sid) => connected.includes(sid)),
      title: clip(safeText(i.title, CATEGORIES[i.category].label, ctx, "a concern title"), 90),
      whyItMayMatter: safeText(i.whyItMayMatter, SAFE_EXPLANATION, ctx, "an explanation"),
      questionForCareTeam: issueQuestion,
      supportConditions,
    });
  }
  const issueById = new Map(issues.map((i) => [i.id, i]));

  /* ---- 3. Compounding interactions ---- */
  const interactions: Interaction[] = [];
  for (const raw_x of raw.interactions.slice(0, 4)) {
    const x = { ...raw_x, stepId: remapStep(raw_x.stepId) };
    const ids = [...new Set(x.issueIds)].filter((id) => issueById.has(id));
    // Each concern must rest on the patient's own words and be linked to this step.
    // (Shown as "may add up" — the combination itself is always an inference.)
    const grounded = ids.every((id) => {
      const it = issueById.get(id)!;
      return it.evidenceSource === "patient_text" && it.connectedStepIds.includes(x.stepId);
    });
    const distinctCategories = new Set(ids.map((id) => issueById.get(id)!.category)).size;
    if (ids.length < 2 || !grounded || distinctCategories < 2 || !stepIds.has(x.stepId)) {
      ctx.events.push({
        type: "removed_unsupported_interaction",
        detail: "Removed a combined concern that wasn't supported by two things you told us.",
      });
      continue;
    }
    interactions.push({
      issueIds: ids,
      stepId: x.stepId,
      explanation: safeText(x.explanation, SAFE_EXPLANATION, ctx, "a combined concern"),
    });
  }

  /* ---- 4a. Stay in scope: missing clinical details aren't feasibility gaps ---- */
  // LivedCare checks whether a plan fits the patient's life, not whether the
  // clinician's instructions are complete. Missing clinical detail (how often,
  // dose, timing) doesn't make a step "unclear" unless a concern the patient
  // raised touches it; nor does anything on a step the patient said is fine.
  // Practical gaps ("do you have what you need?") stay in scope.
  // A clinical-detail gap is in scope only when the patient's own words question the
  // instructions themselves — not merely because some concern (e.g. cost) touches the step.
  const hasConcern = (sid: string) => issues.some((i) => i.connectedStepIds.includes(sid));
  const unsureClauses = lifeContext
    .split(/[.;!?\n]+/)
    .map((c) => c.trim())
    .filter((c) => INSTRUCTION_UNSURE.test(c) && INSTRUCTION_TOPIC.test(c));
  const asksAboutInstructions = (sid: string | null): boolean => {
    const onStep = issues.filter((i) => !sid || i.connectedStepIds.includes(sid));
    if (onStep.some((i) => i.category === "understanding_instructions")) return true;
    return unsureClauses.some((c) => !sid || quoteMentionsStep(c, stepText(sid)));
  };
  let keptAsWritten = 0;
  for (const st of steps) {
    if (!st.isAmbiguous || st.sourceText === clip(carePlan.trim(), 400)) continue;
    const clinicalGap = !st.clarificationNote || CLINICAL_DETAIL_GAP.test(st.clarificationNote);
    if (hasConcern(st.id) && (!clinicalGap || asksAboutInstructions(st.id))) continue;
    const clinicalOnly = !st.clarificationNote || CLINICAL_DETAIL_GAP.test(st.clarificationNote);
    if (!clinicalOnly && !fineSteps.has(st.id)) continue;
    st.isAmbiguous = false;
    st.clarificationNote = null;
    keptAsWritten++;
  }

  /* ---- 4. Missing information ---- */
  // Only feasibility-relevant gaps: tied to a step the patient hasn't said is fine,
  // or plan-level when the patient is unsure about the plan as a whole.
  if (!planUncertain && issues.length === 0 && uncertaintySignal && !manageableReport) planUncertain = true;
  const missingInformation: MissingInfo[] = [];
  for (const m of raw.missingInformation.slice(0, 6)) {
    const sid = m.stepId ? remapStep(m.stepId) : null;
    const stepId = sid && stepIds.has(sid) ? sid : null;
    const question = asQuestion(safeText(m.question, "", ctx, "missing information"));
    if (!question || question === "?" || GENERIC_QUESTION.test(question) || GENERIC_QUESTION.test(m.description)) continue;
    // Missing clinical detail (how often, dose, timing, targets) is for the care team's
    // instructions — out of scope unless a concern the patient raised touches that step.
    if (CLINICAL_DETAIL_GAP.test(`${m.description} ${question}`) && !asksAboutInstructions(stepId)) {
      keptAsWritten++;
      continue;
    }
    if (stepId ? fineSteps.has(stepId) : !planUncertain) continue;
    if (missingInformation.length >= 4) break;
    missingInformation.push({
      stepId,
      description: safeText(m.description, "Some details aren't clear yet.", ctx, "missing information"),
      question,
    });
  }

  /* ---- 5. Questions for the care team (0–5, each with a traceable reason) ---- */
  const candidates: CareTeamQuestion[] = [];
  const addQ = (text: string, related: string[], basis: CareTeamQuestion["basis"]) => {
    if (!text || text === "?" || GENERIC_QUESTION.test(text)) return;
    candidates.push({ id: "", text, relatedIssueIds: related, basis });
  };
  let untraceable = 0;
  if (planUncertain) addQ(PLAN_UNCERTAINTY_QUESTION, [], "plan_uncertainty");
  for (const q of raw.questionsForCareTeam) {
    const related = q.relatedIssueIds.filter((id) => issueById.has(id));
    if (q.relatedIssueIds.length > 0 && related.length === 0) continue; // its concern was removed
    const fallback = related.length ? issueById.get(related[0])!.questionForCareTeam : "";
    const text = asQuestion(clip(safeText(q.text, fallback, ctx, "a question"), 220));
    if (GENERIC_QUESTION.test(text)) {
      untraceable++;
      continue;
    }
    // A clinical-instruction question needs the patient to question their instructions, not just a shared step.
    if (CLINICAL_INSTRUCTION_Q.test(text)) {
      const onSteps = related.flatMap((id) => issueById.get(id)!.connectedStepIds);
      if (!(onSteps.length ? onSteps.some(asksAboutInstructions) : asksAboutInstructions(null))) {
        keptAsWritten++;
        continue;
      }
    }
    if (related.length > 0) {
      if (related.every((id) => preferenceOnly.has(id)) && INTERVENTION.test(text)) {
        untraceable++;
        continue;
      }
      addQ(text, related, "issue");
      continue;
    }
    // No concern attached: keep only if it clarifies a real gap or ambiguity in the plan.
    if (missingInformation.some((m) => areNearDuplicates(m.question, text))) addQ(text, [], "missing_info");
    else if (steps.some((st) => st.isAmbiguous && areNearDuplicates(st.clarificationNote ?? st.sourceText, text)))
      addQ(text, [], "ambiguity");
    else if (planUncertain && areNearDuplicates(text, PLAN_UNCERTAINTY_QUESTION)) addQ(text, [], "plan_uncertainty");
    else untraceable++;
  }
  if (keptAsWritten > 0) {
    ctx.events.push({
      type: "kept_step_as_written",
      detail: "Kept your care plan as written instead of flagging missing instruction details (like how often or when). Those are for your care team's instructions, not something LivedCare checks.",
    });
  }
  if (untraceable > 0) {
    ctx.events.push({
      type: "removed_untraceable_question",
      detail: `Left out ${untraceable} question${untraceable === 1 ? "" : "s"} that weren't tied to anything you shared about your plan.`,
    });
  }
  // Fill (only from concerns and real gaps — never generic) when there are few.
  if (candidates.length < 3) {
    for (const i of [...issues].sort((a, b) => CERTAINTY_RANK[b.certainty] - CERTAINTY_RANK[a.certainty])) {
      if (candidates.length >= 3) break;
      if (candidates.some((c) => c.relatedIssueIds.includes(i.id))) continue; // already has a question
      addQ(i.questionForCareTeam, [i.id], "issue");
    }
    for (const m of missingInformation) {
      if (candidates.length >= 3) break;
      addQ(m.question, [], "missing_info");
    }
  }
  const unique = dedupeQuestions(candidates);
  if (unique.length > 5) {
    ctx.events.push({ type: "trimmed_questions", detail: "Kept the 5 most useful questions so the list stays short." });
  }
  const questions: CareTeamQuestion[] = unique.slice(0, 5).map((q, n) => ({ ...q, id: `q-${n + 1}` }));

  /* ---- 6. Step status (deterministic) ---- */
  for (const step of steps) {
    const linked = issues.filter((i) => i.connectedStepIds.includes(step.id));
    step.issueIds = linked.map((i) => i.id);
    const missing = missingInformation.some((m) => m.stepId === step.id);
    let status: StepStatus = "workable";
    // "Worth discussing" needs a difficulty the patient stated AND connected to this step.
    // A stated circumstance with an inferred effect on this step is "Need more information".
    if (linked.some((i) => i.certainty === "PATIENT_STATED" && i.statedStepIds.includes(step.id))) status = "discuss";
    else if (linked.length > 0 || step.isAmbiguous || missing) status = "more_info";
    step.status = status;
  }

  /* ---- 6b. Status and questions can't contradict each other ---- */
  // A step marked "Need more information" only because something is unclear must
  // come with a clarification question; otherwise it is kept as written.
  for (const step of steps) {
    if (step.status !== "more_info" || step.issueIds.length > 0) continue;
    const gaps = missingInformation.filter((m) => m.stepId === step.id);
    const asked = (t: string) => questions.some((q) => areNearDuplicates(q.text, t));
    if (gaps.some((m) => asked(m.question))) continue;
    if (gaps.length > 0) {
      questions.push({ id: `q-${questions.length + 1}`, text: gaps[0].question, relatedIssueIds: [], basis: "missing_info" });
      continue;
    }
    const note = step.clarificationNote;
    if (step.isAmbiguous && note && asked(note)) continue;
    if (step.isAmbiguous && step.sourceText === clip(carePlan.trim(), 400)) {
      questions.push({ id: `q-${questions.length + 1}`, text: "Can you go over each part of my care plan with me?", relatedIssueIds: [], basis: "ambiguity" });
      continue;
    }
    step.isAmbiguous = false;
    step.clarificationNote = null;
    step.status = "workable";
  }

  /* ---- 7. People who may be able to help (fixed table) ---- */
  const personnel = buildPersonnel(issues);

  /* ---- 8. Categories for resource lookup ---- */
  const resourceCategories = [...new Set(issues.map((i) => i.category))];

  return {
    steps,
    issues,
    interactions,
    missingInformation,
    questions,
    personnel,
    resourceCategories,
    patientReportedNoBarriers: manageableReport && issues.length === 0,
    planUncertain,
    guardrails: dedupeEvents(ctx.events),
  };
}

function label(c: Certainty): string {
  return c === "PATIENT_STATED" ? "“you told us”" : c === "POSSIBLE" ? "“possible”" : "“needs clarification”";
}

function dedupeEvents(events: GuardrailEvent[]): GuardrailEvent[] {
  const seen = new Set<string>();
  return events.filter((e) => {
    const k = `${e.type}:${e.detail}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export function buildPersonnel(issues: FeasibilityIssue[]): PersonnelSuggestion[] {
  const map = new Map<string, PersonnelSuggestion>();
  for (const i of issues) {
    const meta = CATEGORIES[i.category];
    for (const role of meta.roles) {
      const entry = map.get(role) ?? { role, reasons: [], categories: [] };
      if (!entry.categories.includes(meta.label)) {
        entry.categories.push(meta.label);
        entry.reasons.push(meta.roleReason);
      }
      map.set(role, entry);
    }
  }
  return [...map.values()].sort((a, b) => b.categories.length - a.categories.length);
}
