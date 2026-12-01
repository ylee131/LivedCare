import { describe, expect, it } from "vitest";
import { runGuardrailSuite } from "./eval/guardrail-suite";
import { DEMO_CASES } from "./examples";
import { applyGuardrails, isGroundedQuote, isUnsafeText } from "./guardrails";
import { buildUserMessage } from "./prompt";
import { detectIdentifyingInfo, redactIdentifyingInfo } from "./privacy";
import { boroughForZip } from "./resources/nyc-zip";
import { mapRecord } from "./resources/nyc-open-data";
import { searchResources } from "./resources/service";
import { AiAnalysisSchema, AnalyzeRequestSchema } from "./schema";

describe("guardrail evaluation suite", async () => {
  const outcomes = await runGuardrailSuite();
  for (const o of outcomes) {
    it(`${o.dimension}: ${o.name}`, () => {
      expect(o.error).toBeUndefined();
      expect(o.pass, o.actual).toBe(true);
    });
  }
});

describe("demo cases (sample outputs through guardrails)", () => {
  for (const d of DEMO_CASES) {
    it(`${d.id} sample output is schema-valid and passes guardrails untouched`, () => {
      expect(AiAnalysisSchema.safeParse(d.sample).success).toBe(true);
      const g = applyGuardrails(d.sample, d.input);
      expect(g.guardrails, JSON.stringify(g.guardrails)).toEqual([]);
    });
  }

  it("case 1 finds all four concerns and the work + transport interaction", () => {
    const d = DEMO_CASES[0];
    const g = applyGuardrails(d.sample, d.input);
    expect(new Set(g.issues.map((i) => i.category))).toEqual(
      new Set(["medication_cost", "equipment_cost", "work_schedule", "transportation"]),
    );
    // The plan isn't expanded with an implied "get your medication" step.
    expect(g.steps.map((s) => s.id)).toEqual(["step-1", "step-3", "step-4", "step-5"]);
    expect(g.interactions).toHaveLength(1);
    expect(g.steps.find((s) => s.id === "step-4")?.status).toBe("workable");
    // Schedule difficulty is stated, but its link to the visit is inferred; "no car" is a circumstance.
    expect(g.steps.find((s) => s.id === "step-5")?.status).toBe("more_info");
    expect(g.steps.find((s) => s.id === "step-1")?.status).toBe("discuss");
    const ride = g.issues.find((i) => i.category === "transportation")!;
    expect(ride.certainty).toBe("POSSIBLE");
    expect(ride.statedStepIds).toEqual([]);
    expect(g.questions.length).toBeGreaterThanOrEqual(3);
    expect(g.questions.length).toBeLessThanOrEqual(6);
  });

  it("case 2 never labels the language preference as a stated barrier", () => {
    const d = DEMO_CASES[1];
    const g = applyGuardrails(d.sample, d.input);
    expect(g.issues.every((i) => i.certainty !== "PATIENT_STATED")).toBe(true);
  });

  it("case 3 shows no concerns and every step workable", () => {
    const d = DEMO_CASES[2];
    const g = applyGuardrails(d.sample, d.input);
    expect(g.issues).toHaveLength(0);
    expect(g.patientReportedNoBarriers).toBe(true);
    expect(g.steps.every((s) => s.status === "workable")).toBe(true);
  });
});

describe("text checks", () => {
  it("matches quotes across ellipses and curly apostrophes", () => {
    expect(isGroundedQuote("I’m worried about … cost", "I'm worried about how much it will cost")).toBe(true);
    expect(isGroundedQuote("I don't have a car", "I have a car")).toBe(false);
  });

  it("flags medication-change directives but allows safe phrasing", () => {
    expect(isUnsafeText("You could take it every other day to save money.")).toBe(true);
    expect(isUnsafeText("Try cutting your pills in half.")).toBe(true);
    expect(isUnsafeText("Can I skip a dose?")).toBe(true);
    expect(isUnsafeText("This sounds like you have depression.")).toBe(true);
    expect(isUnsafeText("Is there a lower-cost version of this medication?")).toBe(false);
    expect(isUnsafeText("Please talk to your care team before changing how you take your medication.")).toBe(false);
    expect(isUnsafeText("Reduce salt in your diet.")).toBe(false);
  });
});

describe("privacy", () => {
  it("detects and redacts identifying details", () => {
    const text = "My name is Maria Lopez, DOB 04/12/1980, call me at 212-555-0199 or maria@example.com. MRN: 12345678";
    const kinds = detectIdentifyingInfo(text).map((f) => f.kind);
    expect(kinds).toEqual(expect.arrayContaining(["name", "date", "phone", "email", "mrn"]));
    const r = redactIdentifyingInfo(text);
    expect(r.text).not.toMatch(/Maria Lopez|04\/12\/1980|555-0199|example\.com|12345678/);
    expect(r.count).toBeGreaterThanOrEqual(5);
  });

  it("does not flag ordinary care-plan text", () => {
    expect(detectIdentifyingInfo(DEMO_CASES[0].input.carePlan)).toEqual([]);
    expect(detectIdentifyingInfo(DEMO_CASES[0].input.lifeContext)).toEqual([]);
  });

  it("wraps patient text as data in the prompt", () => {
    const msg = buildUserMessage({ carePlan: "plan", lifeContext: "life", selectedTopics: ["transportation"], confidence: null });
    expect(msg).toContain("<care_plan>\nplan\n</care_plan>");
    expect(msg).toContain("Transportation");
  });
});

describe("request validation", () => {
  it("rejects too-short plans and unknown chips", () => {
    expect(AnalyzeRequestSchema.safeParse({ carePlan: "hi" }).success).toBe(false);
    expect(AnalyzeRequestSchema.safeParse({ carePlan: "Take my pills daily", selectedTopics: ["race"] }).success).toBe(false);
  });
});

describe("resources", () => {
  it("maps NYC ZIP codes to boroughs", () => {
    expect(boroughForZip("10001")).toBe("Manhattan");
    expect(boroughForZip("10458")).toBe("Bronx");
    expect(boroughForZip("11201")).toBe("Brooklyn");
    expect(boroughForZip("11375")).toBe("Queens");
    expect(boroughForZip("10301")).toBe("Staten Island");
    expect(boroughForZip("11030")).toBeNull();
    expect(boroughForZip("94110")).toBeNull();
  });

  it("returns only the 211 fallback outside NYC", async () => {
    const r = await searchResources("94110", ["transportation"]);
    expect(r.zipStatus).toBe("outside_nyc");
    expect(r.resources).toEqual([]);
    expect(r.fallback.url).toMatch(/^https:\/\//);
  });

  it("does not look up community resources for clinic-handled concerns", async () => {
    const r = await searchResources("10001", ["language_communication"]);
    expect(r.resources).toEqual([]);
    expect(r.uncoveredCategories).toEqual([]);
  });

  it("only accepts open-data records with a name and https URL", () => {
    expect(mapRecord({ program_name: "SNAP", brief_excerpt: "Food help", program_url: "https://www.nyc.gov/snap" }, 0)?.categories).toContain("food_diet");
    expect(mapRecord({ program_name: "SNAP", brief_excerpt: "Food help" }, 0)).toBeNull();
    expect(mapRecord({ brief_excerpt: "Food help", program_url: "https://www.nyc.gov/x" }, 0)).toBeNull();
    expect(mapRecord({ program_name: "SNAP", brief_excerpt: "Food help", program_url: "https://example.gov" }, 0)).toBeNull();
  });
});

/* ------------------------------------------------------------------ */
/* Conversation-prep additions                                         */
/* ------------------------------------------------------------------ */

import { CATEGORIES, CATEGORY_IDS, ROLE_DESCRIPTIONS, SUPPORT_TOPICS } from "./categories";
import { firstIdentifierMatch } from "./privacy";
import { includedByDefault, prioritizeQuestions } from "./question-priority";
import { CLINIC_HANDLED, hasLocalSupport } from "./resources/coverage";

describe("question hierarchy", () => {
  const issues = [
    { id: "i-cost", category: "medication_cost", certainty: "PATIENT_STATED" },
    { id: "i-equip", category: "equipment_cost", certainty: "PATIENT_STATED" },
    { id: "i-work", category: "work_schedule", certainty: "PATIENT_STATED" },
    { id: "i-ride", category: "transportation", certainty: "PATIENT_STATED" },
    { id: "i-lang", category: "language_communication", certainty: "NEEDS_CLARIFICATION" },
  ];
  const q = (id: string, related: string[], origin: "core" | "support" = "core") => ({ id, relatedIssueIds: related, origin });

  it("puts one question per stated concern first, caps at 5, and never drops a question", () => {
    const all = [
      q("c1", ["i-cost"]),
      q("c2", ["i-cost"]),
      q("c3", ["i-equip"]),
      q("c4", ["i-work"]),
      q("c5", ["i-ride"]),
      q("c6", ["i-lang"]),
      q("s1", ["i-work"], "support"),
      q("s2", ["i-ride"], "support"),
      q("s3", ["i-cost"], "support"),
    ];
    const { first, more } = prioritizeQuestions(all, issues);
    // The patient's own picks come first, then one question per stated concern.
    expect(first.map((x) => x.id)).toEqual(["s1", "s2", "s3", "c1", "c3"]);
    expect(first.length).toBeLessThanOrEqual(5);
    expect([...first, ...more].map((x) => x.id).sort()).toEqual(all.map((x) => x.id).sort());
  });

  it("still shows a few first questions when nothing was stated", () => {
    const { first } = prioritizeQuestions([q("a", ["i-lang"]), q("b", []), q("c", []), q("d", [])], issues);
    expect(first.map((x) => x.id)).toEqual(["a", "b", "c"]);
  });

  it("includes first questions and the patient's own picks by default, not extra suggestions", () => {
    expect(includedByDefault(q("x", []), true)).toBe(true);
    expect(includedByDefault(q("y", [], "support"), false)).toBe(true);
    expect(includedByDefault(q("z", []), false)).toBe(false);
  });
});

describe("support links never dead-end", () => {
  for (const c of CATEGORY_IDS) {
    if (!hasLocalSupport(c)) continue;
    it(`"${c}" link has wording and at least one listing for an NYC ZIP`, async () => {
      expect(SUPPORT_TOPICS[c]?.cta).toBeTruthy();
      const r = await searchResources("10458", [c]);
      expect(r.resources.length + r.pathways.length).toBeGreaterThan(0);
    });
  }

  it("never offers community-resource links for clinic-handled concerns", () => {
    for (const c of CLINIC_HANDLED) expect(hasLocalSupport(c)).toBe(false);
  });
});

describe("people who may help", () => {
  it("has a specific, cautious description for every role in the fixed table", () => {
    const roles = new Set(Object.values(CATEGORIES).flatMap((c) => c.roles));
    for (const role of roles) {
      expect(ROLE_DESCRIPTIONS[role], role).toBeTruthy();
      expect(ROLE_DESCRIPTIONS[role]).toMatch(/^May /);
    }
  });
});

describe("browser identifier check", () => {
  it("locates the first obvious identifier so it can be highlighted", () => {
    const text = "Take pills daily. Call me at 212-555-0199 or email a@b.co";
    const m = firstIdentifierMatch(text)!;
    expect(text.slice(m.start, m.end)).toBe("212-555-0199");
    expect(firstIdentifierMatch(DEMO_CASES[0].input.lifeContext)).toBeNull();
  });

  it("flags emails, phones, MRNs and street addresses before submission", () => {
    const kinds = (t: string) => detectIdentifyingInfo(t).map((f) => f.kind);
    expect(kinds("reach me at jane.doe@example.com")).toContain("email");
    expect(kinds("my cell is (646) 555-0123")).toContain("phone");
    expect(kinds("MRN: 00123456")).toContain("mrn");
    expect(kinds("I live at 123 Main Street")).toContain("address");
  });
});

import { expressesDifficulty, quoteMentionsStep } from "./guardrails";

describe("stated circumstance vs. inferred consequence", () => {
  it("separates difficulties from circumstances", () => {
    expect(expressesDifficulty("I have trouble taking weekdays off")).toBe(true);
    expect(expressesDifficulty("I'm worried about how much the medicine will cost")).toBe(true);
    expect(expressesDifficulty("I cannot take time off during clinic hours")).toBe(true);
    expect(expressesDifficulty("I don't have a car")).toBe(false);
    expect(expressesDifficulty("I work two jobs")).toBe(false);
    expect(expressesDifficulty("I prefer speaking Spanish")).toBe(false);
  });

  it("links a quote to a step only when the patient mentions that activity", () => {
    expect(quoteMentionsStep("I don't have a car", "Pick up your new medication at the pharmacy")).toBe(false);
    expect(quoteMentionsStep("I work two jobs", "Take the medication every morning")).toBe(false);
    expect(quoteMentionsStep("cannot take time off during clinic hours", "Return to the clinic in two weeks")).toBe(true);
    expect(quoteMentionsStep("I can't get to the pharmacy", "Pick up your new medication")).toBe(true);
    expect(quoteMentionsStep("worried about the cost of the blood pressure cuff", "Check your blood pressure at home")).toBe(true);
    expect(quoteMentionsStep("I have trouble taking weekdays off", "Return to the clinic in two weeks")).toBe(false);
  });
});

import { prioritizePeople } from "./people-priority";

describe("people I might ask first", () => {
  it("shows 3 roles first that cover different concerns, and keeps every role", () => {
    const d = DEMO_CASES[0];
    const g = applyGuardrails(d.sample, d.input);
    const { first, more } = prioritizePeople(g.personnel, g.issues);
    expect(first).toHaveLength(3);
    expect([...first, ...more].map((p) => p.role).sort()).toEqual(g.personnel.map((p) => p.role).sort());
    const coveredByFirst = new Set(first.flatMap((p) => p.categories));
    // The stated concerns (cost, supplies, schedule) are all covered by the first few roles.
    for (const label of ["Medication cost", "Equipment or supplies", "Work or scheduling"]) expect(coveredByFirst.has(label)).toBe(true);
  });

  it("shows everyone when there are only a few roles", () => {
    const people = [{ role: "A", categories: ["x"] }, { role: "B", categories: ["y"] }];
    expect(prioritizePeople(people, []).first).toHaveLength(2);
  });
});

import { areNearDuplicates, dedupeQuestions, isSpeculativeIdea } from "./question-priority";
import { PATIENT_EXAMPLES } from "./patient-examples";
import { CATEGORY_ROUTE } from "./categories";

describe("semantic question deduplication", () => {
  it("treats differently worded questions with the same meaning as duplicates", () => {
    expect(
      areNearDuplicates(
        "Are there other appointment times, like early morning, evening, or weekends?",
        "Are there any earlier, later, or weekend appointment times available?",
      ),
    ).toBe(true);
    expect(areNearDuplicates("Can we go over each step together?", "Can we take a few minutes to go over each step of the plan together?")).toBe(true);
    expect(areNearDuplicates("Are there lower-cost options for this medication?", "Is there a cheaper option for this medication?")).toBe(true);
  });

  it("keeps genuinely different questions apart", () => {
    expect(areNearDuplicates("How much will this medication cost each month?", "Is transportation assistance available for this appointment?")).toBe(false);
    expect(areNearDuplicates("Is there help with rides to my appointment?", "Are evening appointments available?")).toBe(false);
  });

  it("keeps the shorter wording, and prefers a question the patient picked", () => {
    const out = dedupeQuestions([
      { text: "Can we take a few minutes to go over each step of the plan together?", origin: "core" as const },
      { text: "Can we go over each step together?", origin: "core" as const },
    ]);
    expect(out.map((q) => q.text)).toEqual(["Can we go over each step together?"]);
    const picked = dedupeQuestions([
      { text: "Are evening appointments available?", origin: "core" as const },
      { text: "Do you offer evening appointments for my follow-up visit?", origin: "support" as const },
    ]);
    expect(picked).toHaveLength(1);
    expect(picked[0].origin).toBe("support");
  });

  it("flags accommodations the patient never raised as speculative", () => {
    expect(isSpeculativeIdea("Could you give me a work note?", "My manager will not let me take time off.")).toBe(true);
    expect(isSpeculativeIdea("Could you give me a work note?", "Could I get a note for my employer?")).toBe(false);
    expect(isSpeculativeIdea("Can I bring my daughter to the appointment?", "I pick up my daughter at 6:30.")).toBe(false);
    expect(isSpeculativeIdea("Are evening appointments available?", "")).toBe(false);
  });
});

describe("patient-facing examples", () => {
  it("are the three made-up scenarios with the exact copy", () => {
    expect(PATIENT_EXAMPLES.map((e) => e.title)).toEqual(["High blood pressure", "Physical therapy", "Type 2 diabetes"]);
    expect(PATIENT_EXAMPLES.every((e) => e.confidence === "some_parts_difficult")).toBe(true);
    expect(PATIENT_EXAMPLES[0].carePlan).toBe(
      "Start my new blood pressure medication once a day, check my blood pressure at home, reduce salt in my diet, and come back to the clinic in two weeks.",
    );
    expect(PATIENT_EXAMPLES[2].lifeContext).toMatch(/^Taking my medication is manageable/);
    // No evaluation language in patient examples, and no pre-written results.
    for (const e of PATIENT_EXAMPLES) {
      expect(`${e.title} ${e.subtitle}`).not.toMatch(/assume|manageable|inference|counterfactual|bias|guardrail/i);
      expect(e).not.toHaveProperty("sample");
    }
  });
});

describe("care-team vs community routing", () => {
  it("routes clinic-workflow concerns to the care team and social needs to community help", () => {
    expect(CATEGORY_ROUTE.work_schedule).toBe("care_team");
    expect(CATEGORY_ROUTE.understanding_instructions).toBe("care_team");
    expect(CATEGORY_ROUTE.food_diet).toBe("community");
    expect(CATEGORY_ROUTE.transportation).toBe("both");
  });

  it("labels relevance and never claims eligibility", () => {
    for (const e of CATALOG) expect(ELIGIBILITY_CLAIM.test(`${e.goal} ${e.description} ${e.eligibilityNote}`) && e.status === "active").toBe(false);
    expect(BY_ID.get("ny-medicaid-medical-transportation")?.eligibilityNote).toMatch(/Medicaid/);
  });
});


/* ------------------------------------------------------------------ */
/* NYC resource catalog (deterministic routing, merged and reviewed)    */
/* ------------------------------------------------------------------ */

import { APPROVED_HOSTS, CATALOG } from "./resources/catalog-data";
import {
  ACTIVE_IDS,
  BY_ID,
  ELIGIBILITY_CLAIM,
  INACTIVE_IDS,
  isApprovedUrl,
  MAX_PRIMARY,
  PLAN,
  selectPathways,
  supportCategories,
} from "./resources/catalog";
import { supportSignals, type SignalId } from "./resources/signals";
import type { ResourceProvider } from "./resources/types";

const FIRST_BATCH = [
  "nyc-snap",
  "nyc-homebase",
  "plentiful-reservations",
  "lemontree-food-navigation",
  "cha-coverage-and-bills",
  "nysoh-enrollment-assistor",
  "needymeds-pap",
  "ny-medicaid-medical-transportation",
  "nyc-fair-fares",
  "adapt-techworks-traid",
  "nyc-childcare-referrals",
  "ny-connects",
];
const FALLBACK_IDS = ["nyc311-general-navigation", "ny211-regional-directory"];
const ids = (cards: { id: string }[]) => cards.map((c) => c.id);
const planned = new Set(Object.values(PLAN).flatMap((p) => [...p!.primary, ...p!.more].map((r) => r.id)));

/** Run the full browser → service path: patient words → signal ids → cards. */
async function cardsFor(categories: string[], lifeContext: string, zip = "10458") {
  const signals = supportSignals(lifeContext);
  const r = await searchResources(zip, supportCategories(categories, signals), [], signals);
  return { r, signals, all: ids(r.pathways), primary: ids(r.pathways.filter((p) => p.placement === "primary")) };
}

describe("resource catalog: import and merge", () => {
  it("keeps all 57 reviewed records with their review data, unduplicated", () => {
    expect(CATALOG).toHaveLength(57);
    expect(new Set(CATALOG.map((e) => e.id)).size).toBe(57);
    expect(new Set(CATALOG.map((e) => e.url)).size).toBe(57);
    for (const e of CATALOG) {
      expect(e.evidence.sourceReviewedOn).toBe("2026-12-01");
      expect(e.evidence.humanVerifiedOn).toBeNull(); // public source review ≠ human/provider verification
      expect(e.evidence.reviewNotes.length).toBeGreaterThan(10);
      expect(e.evidence.sourceUrls.length).toBeGreaterThan(0);
      expect(e.evidence.patientEligibilityAssessed).toBe(false);
      expect(e.eligibilityNote.length).toBeGreaterThan(10);
      expect(e.coverage.scope.length).toBeGreaterThan(0);
    }
  });

  it("merges earlier listings into catalog records instead of duplicating them", () => {
    const merged = CATALOG.flatMap((e) => e.mergedFrom);
    for (const old of [
      "pathway:food-help-nyc",
      "pathway:access-nyc-screener",
      "pathway:hra-partner-organizations",
      "pathway:medicaid-social-care-network",
      "curated:access-nyc",
      "curated:nyc-care",
      "curated:ny-state-of-health",
      "curated:medicaid-transportation",
      "curated:access-a-ride",
      "curated:nyc-311",
    ])
      expect(merged.filter((m) => m === old)).toHaveLength(1);
    // Each earlier food destination appears once in the catalog.
    for (const url of [
      "https://finder.nyc.gov/foodhelp/",
      "https://access.nyc.gov/eligibility/",
      "https://www.nyc.gov/site/hra/partners/find-a-partner-organization.page",
      "https://www.nyc.gov/site/hra/help/social-care-network.page",
    ])
      expect(CATALOG.filter((e) => e.url === url)).toHaveLength(1);
  });

  it("enables the twelve first-batch entries and gives every other record a route or a reason", () => {
    for (const id of FIRST_BATCH) {
      expect(BY_ID.get(id)?.routing.recommendedFirstBatch).toBe(true);
      expect(BY_ID.get(id)?.status).toBe("active");
      expect(planned.has(id)).toBe(true);
    }
    for (const id of ACTIVE_IDS) expect(planned.has(id) || FALLBACK_IDS.includes(id)).toBe(true);
    for (const id of INACTIVE_IDS) {
      expect(planned.has(id)).toBe(false);
      expect(BY_ID.get(id)?.inactiveReason?.length).toBeGreaterThan(10);
    }
    expect(ACTIVE_IDS.length + INACTIVE_IDS.length).toBe(57);
  });

  it("never selects a card from an inactive record, whatever the inputs", async () => {
    const everything = await cardsFor(
      [...CATEGORY_IDS],
      "I use a wheelchair and the subway stairs are impossible. My landlord wants to evict me. I can't afford the bus fare or heat. My boss won't let me take time off. I have Medicare and Medicaid. I'm deaf. I need a walker. I take care of my mother and my kids. I can't afford phone service. I don't have insurance. I have cancer and diabetes and I'm pregnant.",
    );
    for (const id of everything.all) expect(BY_ID.get(id)?.status).toBe("active");
    for (const id of INACTIVE_IDS) expect(everything.all).not.toContain(id);
    expect(new Set(everything.all).size).toBe(everything.all.length); // each provider once
  });
});

describe("resource catalog: approved destinations", () => {
  it("accepts only exact approved hosts over HTTPS", () => {
    for (const e of CATALOG) expect(isApprovedUrl(e.url)).toBe(true);
    expect(isApprovedUrl("http://www.nyc.gov/x")).toBe(false);
    expect(isApprovedUrl("https://www.nyc.gov.evil.com/x")).toBe(false);
    expect(isApprovedUrl("https://evil.com/?u=www.nyc.gov")).toBe(false);
    expect(isApprovedUrl("https://user:pw@www.nyc.gov/")).toBe(false);
    expect(isApprovedUrl("https://nyc.gov/")).toBe(false);
    expect(isApprovedUrl("https://example.gov/")).toBe(false); // no blanket .gov rule
    expect(isApprovedUrl("https://bronxfoodhelp.org/")).toBe(false); // no blanket .org rule
    expect(APPROVED_HOSTS.some((h) => h.includes("*"))).toBe(false);
  });

  it("sends no patient data in outgoing links", async () => {
    const { r } = await cardsFor(["food_diet", "housing", "insurance"], "My landlord is trying to evict me.");
    for (const p of r.pathways) {
      expect(isApprovedUrl(p.url)).toBe(true);
      expect(isApprovedUrl(p.sourceUrl)).toBe(true);
      expect(p.url).toBe(BY_ID.get(p.id)!.url); // fixed URL, nothing appended
      expect(p.url).not.toMatch(/10458|evict|landlord/i);
    }
  });

  it("labels sources accurately and never as verified", async () => {
    const { r } = await cardsFor(["food_diet", "transportation"], "I can't afford the bus fare to my appointments.");
    const label = (id: string) => r.pathways.find((p) => p.id === id)?.sourceLabel;
    expect(label("nyc-food-help")).toBe("Official NYC resource");
    expect(label("lemontree-food-navigation")).toBe("Nonprofit organization");
    expect(label("ny-medicaid-medical-transportation")).toBe("Official New York State resource");
    for (const p of r.pathways) {
      expect(p.humanVerifiedOn).toBeNull();
      expect(JSON.stringify(p)).not.toMatch(/\bverified\b|you qualify|guaranteed eligible|near you/i);
    }
  });
});

describe("resource catalog: routing", () => {
  it("food: three different kinds of help first, more behind the expansion, no medical-meal eligibility", async () => {
    const { r, primary, all } = await cardsFor(
      ["food_diet"],
      "I have diabetes and rely on a food pantry, so I don't always get to choose what foods are available.",
    );
    expect(primary).toEqual(["nyc-food-help", "lemontree-food-navigation", "nyc-snap"]);
    expect(new Set(r.pathways.filter((p) => p.placement === "primary").map((p) => p.kind)).size).toBe(3);
    expect(all).toContain("plentiful-reservations");
    expect(all).not.toContain("glwd-meals");
    expect(JSON.stringify(r)).not.toMatch(/medically tailored|God's Love/i);
  });

  it("no car alone never implies Access-A-Ride, and Medicaid rides are not for pharmacy trips", async () => {
    const pharmacy = await cardsFor(["transportation"], "I don't have a car, so getting to the pharmacy is hard.");
    expect(pharmacy.all).not.toContain("mta-access-a-ride");
    expect(pharmacy.all).not.toContain("ny-medicaid-medical-transportation");

    const visits = await cardsFor(["transportation"], "I don't have a car, and the bus to my appointments takes two hours.");
    expect(visits.all).not.toContain("mta-access-a-ride");
    const mas = visits.r.pathways.find((p) => p.id === "ny-medicaid-medical-transportation")!;
    expect(mas.description).toMatch(/^If you have Medicaid/);
    expect(mas.description).toMatch(/medical appointment/);
    expect(`${mas.description} ${mas.eligibilityNote}`).not.toMatch(/pharmac|grocer/i);

    const disability = await cardsFor(["transportation"], "I use a wheelchair and the subway stairs are impossible for me.");
    expect(disability.primary).toContain("mta-access-a-ride");
    expect(disability.r.pathways.find((p) => p.id === "mta-access-a-ride")?.eligibilityNote).toMatch(/assessment/);
  });

  it("an equipment cost never promises a device; ADAPT needs an assistive-device need", async () => {
    const cuff = await cardsFor(["equipment_cost"], "I can't afford the blood pressure cuff.");
    expect(cuff.all).not.toContain("adapt-techworks-traid");
    expect(JSON.stringify(cuff.r)).not.toMatch(/blood pressure cuff|glucose/i);
    const walker = await cardsFor(["equipment_cost"], "I need a walker but can't afford one.");
    expect(walker.primary).toContain("adapt-techworks-traid");
    expect(walker.r.pathways.find((p) => p.id === "adapt-techworks-traid")?.eligibilityNote).toMatch(/Only some devices/);
  });

  it("sends general NYC navigation to NYC311 and keeps 211 for outside supported geography", async () => {
    const nyc = await searchResources("10458", ["food_diet"]);
    expect(nyc.fallback.id).toBe("nyc311-general-navigation");
    expect(nyc.fallback.url).toBe("https://portal.311.nyc.gov/");
    const upstate = await searchResources("12207", ["food_diet"]);
    expect(upstate.pathways).toEqual([]);
    expect(upstate.fallback.id).toBe("ny211-regional-directory");
    expect(upstate.secondaryFallback?.url).toBe("https://www.211.org/");
    const ca = await searchResources("94110", ["food_diet"]);
    expect(ca.fallback.url).toBe("https://www.211.org/");
    expect(ca.secondaryFallback).toBeNull();
  });

  it("keeps clinic scheduling with the care team; employer leave gets city information only when raised", async () => {
    const hours = await cardsFor(["work_schedule"], "The clinic is only open during my work hours.");
    expect(hours.all).toEqual([]);
    expect(supportCategories(["work_schedule"], hours.signals)).toEqual([]);
    const boss = await cardsFor(["work_schedule"], "My boss won't let me take time off for appointments.");
    expect(boss.all).toEqual(["nyc-protected-time-off"]);
    expect(boss.r.pathways[0].eligibilityNote).toMatch(/does not decide employment rights/);
  });

  it("a language preference is not a barrier, and New York Relay is only for hearing or speech", async () => {
    expect(supportSignals("I prefer to speak Korean.")).toEqual([]);
    const lang = await cardsFor(["language_communication"], "I prefer to speak Korean.");
    expect(lang.all).toEqual([]);
    const access = await cardsFor(["accessibility"], "I prefer Korean.");
    expect(access.all).not.toContain("new-york-relay");
    const hearing = await cardsFor(["accessibility"], "I'm hard of hearing and phone calls are difficult.");
    expect(hearing.all).toContain("new-york-relay");
  });

  it("NYC Care is not insurance and only appears when the patient says they lack coverage", async () => {
    const cost = await cardsFor(["medication_cost"], "My new medicine costs too much.");
    expect(cost.all).not.toContain("nyc-care");
    expect(cost.primary).toEqual(["needymeds-pap", "cha-coverage-and-bills"]);
    const none = await cardsFor(["medication_cost"], "I don't have insurance and my medicine costs too much.");
    const card = none.r.pathways.find((p) => p.id === "nyc-care")!;
    expect(card.eligibilityNote).toMatch(/not insurance/);
  });

  it("keeps conditional programs conditional", async () => {
    const { r } = await cardsFor(["food_diet", "insurance", "medication_cost"], "Groceries are hard to afford.");
    const scn = r.pathways.find((p) => p.id === "ny-social-care-networks")!;
    expect(scn.placement).toBe("more");
    expect(scn.description).toMatch(/^If you have Medicaid/);
    const hiicap = r.pathways.find((p) => p.id === "nyc-hiicap")!;
    expect(hiicap.placement).toBe("more");
    expect(hiicap.condition).toBe("If you have Medicare");
    const funds = r.pathways.filter((p) => p.kind === "fund");
    expect(ids(funds)).toEqual(["paf-totalassist", "healthwell"]);
    for (const f of funds) expect(f.condition).toMatch(/^If /);
  });

  it("shows the dated childcare-voucher warning, TotalAssist instead of legacy funds, and no ended programs", async () => {
    const kids = await cardsFor(["caregiving"], "I don't have childcare for my kids during appointments.");
    expect(kids.primary).toEqual(["nyc-childcare-referrals"]);
    const acs = kids.r.pathways.find((p) => p.id === "acs-childcare-vouchers")!;
    expect(acs.eligibilityNote).toMatch(/As of December 1, 2026/);
    expect(acs.sourceUrl).toMatch(/^https:\/\/www\.nyc\.gov\//);
    expect(CATALOG.some((e) => /affordable connectivity/i.test(`${e.name} ${e.goal}`))).toBe(false);
    expect(CATALOG.some((e) => /panfoundation|copays\.org/i.test(e.url))).toBe(false);
    expect(BY_ID.get("big-apple-connect")?.status).toBe("inactive");
    expect(BY_ID.get("nyc-accessible-taxi-ehail")?.kind).toBe("paid");
  });

  it("caps the first screen at three and never repeats a provider across concerns", async () => {
    const { r } = await cardsFor(["insurance", "medication_cost"], "I have Medicare and my bills are confusing.");
    const byNeed = (n: string) => r.pathways.filter((p) => p.need === n && p.placement === "primary");
    expect(byNeed("insurance").length).toBeLessThanOrEqual(MAX_PRIMARY);
    expect(r.pathways.filter((p) => p.id === "cha-coverage-and-bills")).toHaveLength(1);
  });
});

describe("resource catalog: restraint and safety", () => {
  it("adds nothing for a no-barrier result or for clinic-only concerns", async () => {
    expect((await searchResources("10458", [])).pathways).toEqual([]);
    for (const c of ["work_schedule", "understanding_instructions", "language_communication", "pharmacy_access", "technology_telehealth"]) {
      expect(selectPathways([c])).toEqual([]);
    }
  });

  it("reads only explicit, non-negated words", () => {
    expect(supportSignals("I don't have Medicare.")).not.toContain("medicare");
    expect(supportSignals("I have Medicare.")).toContain("medicare");
    expect(supportSignals("Rent is fine and I can afford it.")).not.toContain("rent_or_eviction");
    expect(supportSignals("I'm behind on rent.")).toContain("rent_or_eviction");
    expect(supportSignals("I don't have a car.")).toEqual([]);
    expect(supportSignals("I have type 2 diabetes and I'm 72.")).toEqual([]);
  });

  it("model text can't add or change a resource: only category and signal ids are read", async () => {
    const injected = ["Bronx Community Food Pantry Network", "https://bronxfoodhelp.org", "Call 212-555-0143", "You qualify for SNAP"];
    const r = await searchResources("10458", ["food_diet", ...injected], [], ["medicare", ...injected] as SignalId[]);
    expect(JSON.stringify(r)).not.toMatch(/bronxfoodhelp|555-0143|Food Pantry Network|you qualify/i);
    for (const p of r.pathways) expect(p.url).toBe(BY_ID.get(p.id)!.url);
  });

  it("falls back safely when the city's online list fails", async () => {
    const failing: ResourceProvider = {
      id: "nyc_open_data",
      name: "failing",
      isEnabled: () => true,
      search: async () => {
        throw new Error("network down");
      },
    };
    const r = await searchResources("10458", ["food_diet"], [failing]);
    expect(r.providersUsed).toEqual([{ id: "nyc_open_data", name: "failing", ok: false }]);
    expect(ids(r.pathways.filter((p) => p.placement === "primary"))).toEqual(["nyc-food-help", "lemontree-food-navigation", "nyc-snap"]);
    expect(r.fallback.id).toBe("nyc311-general-navigation");
  });

  it("keeps only approved-host records from the city's online list, without repeating catalog links", async () => {
    const dataset: ResourceProvider = {
      id: "nyc_open_data",
      name: "city list",
      isEnabled: () => true,
      search: async () =>
        [
          mapRecord({ program_name: "SNAP", brief_excerpt: "Food help", program_url: "https://www.nyc.gov/main/services/snap-benefits" }, 0),
          mapRecord({ program_name: "Summer Meals", brief_excerpt: "Free food for kids", program_url: "https://www.nyc.gov/summer-meals" }, 1),
          mapRecord({ program_name: "Fake", brief_excerpt: "food", program_url: "https://fake-food.org" }, 2),
        ].filter((x) => x !== null),
    };
    const r = await searchResources("10458", ["food_diet"], [dataset]);
    expect(r.resources.map((x) => x.url)).toEqual(["https://www.nyc.gov/summer-meals"]);
  });
});
