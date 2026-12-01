/**
 * Support signals: a few fixed, narrow topics read from the patient's OWN words
 * ("my landlord is trying to evict me", "I can't afford the bus fare").
 *
 * They only decide which already-approved catalog options fit a concern the
 * guardrails have already found. They are never shown as facts, never sent to
 * the AI, and only their fixed ids (never the words) go to LivedCare's
 * resource lookup. Runs in the browser.
 *
 * Rules:
 *  - Explicit words only. No diagnoses, age, income, insurance or immigration
 *    status is ever inferred. A car, a long bus ride, or a diagnosis is not a
 *    disability; a language preference is not a request for help.
 *  - Clauses where the patient says something is fine are ignored.
 *  - A stated fact ("I have Medicare") must not be negated ("I don't have Medicare").
 */
import { expressesDifficulty, manageableClauses } from "../guardrails";

export const SIGNAL_IDS = [
  "rent_or_eviction",
  "energy_cost",
  "transit_cost",
  "medical_trip",
  "disability_transit",
  "wheelchair",
  "disability",
  "assistive_device",
  "hearing_speech",
  "childcare",
  "adult_care",
  "employer_leave",
  "uninsured",
  "medicare",
  "medicaid",
  "phone_internet_cost",
] as const;
export type SignalId = (typeof SIGNAL_IDS)[number];

const COST = /\b(afford\w*|cost\w*|expensive|money|pay for|paying for|pricey|too much)\b/i;
const TRANSIT = /\b(bus(es)?|subways?|trains?|transit|stairs|stations?|metro|public transportation)\b/i;
const MOBILITY =
  /\b(wheelchair|walker|power chair|mobility (scooter|device|aid)|disabilit(y|ies)|disabled|can'?t (walk|climb|stand)|cannot (walk|climb|stand)|unable to (walk|climb|stand)|hard (for me )?to (walk|climb))\b/i;

interface Rule {
  id: SignalId;
  test: (clause: string) => boolean;
  /** A stated fact: skip when negated ("I don't have …", "not on …"). */
  fact?: RegExp;
}

const NEGATED_BEFORE = /\b(no|not|never|don'?t|do not|doesn'?t|does not|isn'?t|aren'?t|without|n't have)\b[\w\s']{0,14}$/i;

const RULES: Rule[] = [
  {
    id: "rent_or_eviction",
    test: (c) =>
      /\b(evict\w*|rent|landlord|housing court|lose (my|our) (apartment|home|housing)|losing (my|our) (apartment|home|housing)|homeless\w*|shelter)\b/i.test(c) &&
      (expressesDifficulty(c) || /\b(behind on|evict\w*|homeless\w*)\b/i.test(c)),
  },
  {
    id: "energy_cost",
    test: (c) =>
      /\b(heat(ing)?|electric(ity)?|utilit(y|ies)|con ?ed|gas bill|power bill|energy bill|shut ?off|air condition\w*)\b/i.test(c) &&
      expressesDifficulty(c),
  },
  { id: "transit_cost", test: (c) => /\b(fares?|metrocard|omny|subway|bus|train|transit)\b/i.test(c) && COST.test(c) && expressesDifficulty(c) },
  {
    // Trips to medical care — not pharmacy or grocery runs.
    id: "medical_trip",
    test: (c) =>
      /\b(appointments?|visits?|clinic|doctor'?s?|hospital|physical therapy|therapy|follow[- ]?ups?|check[- ]?ups?|dialysis)\b/i.test(c) &&
      /\b(car|ride|rides|bus|subway|train|transit|drive|driving|get there|getting there|get to|getting to|travel\w*|taxi|transportation|far)\b/i.test(c),
  },
  // Difficulty using transit BECAUSE of a disability, in the patient's words. No car is not enough.
  { id: "disability_transit", test: (c) => MOBILITY.test(c) && TRANSIT.test(c) },
  { id: "wheelchair", test: (c) => /\b(wheelchair|power chair)\b/i.test(c), fact: /\b(wheelchair|power chair)\b/i },
  { id: "disability", test: (c) => /\b(disabilit(y|ies)|disabled)\b/i.test(c), fact: /\b(disabilit(y|ies)|disabled)\b/i },
  {
    // Assistive devices only. A blood pressure cuff, glucose meter, or test strips are not assistive devices.
    id: "assistive_device",
    test: (c) =>
      /\b(wheelchair|walker|cane|crutches|shower chair|grab bars?|hearing aids?|communication (device|board)|assistive|adaptive (equipment|device|technology)|mobility (device|aid|scooter)|scooter|lift chair|commode)\b/i.test(c),
  },
  {
    id: "hearing_speech",
    test: (c) => /\b(deaf|hard of hearing|hearing (loss|impair\w*)|can'?t hear|trouble hearing|speech (disability|impair\w*)|hard (for me )?to speak|can'?t speak)\b/i.test(c),
  },
  { id: "childcare", test: (c) => /\b(child ?care|day ?care|babysit\w*|kids?|children|my (son|daughter|baby|toddler|child)|after-?school)\b/i.test(c) },
  {
    id: "adult_care",
    test: (c) =>
      /\b(car(e|ing) (of|for) (my )?(elderly )?(mother|mom|father|dad|parents?|husband|wife|spouse|partner|grand\w+|aunt|uncle|sister|brother)|caregiver (for|to)|my (mother|mom|father|dad|parents?|husband|wife|spouse|grandmother|grandfather) (needs|depends|relies))\b/i.test(c),
  },
  {
    // Trouble getting time off from a job — not clinic hours.
    id: "employer_leave",
    test: (c) =>
      /\b(boss|employer|manager|supervisor|work|job)\b/i.test(c) &&
      /\b(time off|leave|days? off|sick days?|fired|lose (my|the) job|unpaid)\b/i.test(c) &&
      expressesDifficulty(c),
  },
  {
    id: "uninsured",
    test: (c) =>
      /\b(no (health )?insurance|uninsured|(don'?t|do not) have (any )?(health )?insurance(?! (problems?|issues?|concerns?))|lost (my )?(health )?(insurance|coverage)|can'?t afford (health )?insurance|without (health )?insurance)\b/i.test(c),
  },
  { id: "medicare", test: (c) => /\bmedicare\b/i.test(c), fact: /\bmedicare\b/i },
  { id: "medicaid", test: (c) => /\bmedicaid\b/i.test(c), fact: /\bmedicaid\b/i },
  {
    id: "phone_internet_cost",
    test: (c) => /\b(phone|internet|wi-?fi|data plan|broadband)\b/i.test(c) && COST.test(c) && expressesDifficulty(c),
  },
];

function clauses(text: string): string[] {
  return text
    .split(/[.;!?\n]+|,?\s+but\s+|,?\s+however,?\s+|\s+although\s+/i)
    .map((c) => c.trim())
    .filter(Boolean);
}

function negated(clause: string, fact: RegExp): boolean {
  const m = fact.exec(clause);
  if (!m) return true;
  return NEGATED_BEFORE.test(clause.slice(0, m.index));
}

/** Signals from the patient's own words about their life. */
export function supportSignals(lifeContext: string): SignalId[] {
  const fine = new Set(manageableClauses(lifeContext).map((c) => c.toLowerCase()));
  const live = clauses(lifeContext).filter((c) => !fine.has(c.toLowerCase()));
  const found = new Set<SignalId>();
  for (const rule of RULES) {
    for (const c of live) {
      if (!rule.test(c)) continue;
      if (rule.fact && negated(c, rule.fact)) continue;
      found.add(rule.id);
      break;
    }
  }
  return SIGNAL_IDS.filter((id) => found.has(id));
}
