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
    expect(mapRecord({ program_name: "SNAP", brief_excerpt: "Food help", program_url: "https://example.gov" }, 0)?.categories).toContain("food_diet");
    expect(mapRecord({ program_name: "SNAP", brief_excerpt: "Food help" }, 0)).toBeNull();
    expect(mapRecord({ brief_excerpt: "Food help", program_url: "https://x.gov" }, 0)).toBeNull();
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
import { LOCAL_RESOURCES } from "./resources/verified-local";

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
    for (const r of LOCAL_RESOURCES) {
      expect(r.directFor.every((c) => r.categories.includes(c))).toBe(true);
      expect(r.eligibilityNote ?? "").not.toMatch(/you (qualify|are eligible)/i);
    }
    expect(LOCAL_RESOURCES.find((r) => r.id === "medicaid-transportation")?.eligibilityNote).toMatch(/Medicaid/);
  });
});

/* ------------------------------------------------------------------ */
/* Food support pathways (deterministic, official NYC sources)          */
/* ------------------------------------------------------------------ */

import { ELIGIBILITY_CLAIM, isOfficialUrl, PATHWAYS, pathwaysFor } from "./resources/pathways";
import type { ResourceProvider } from "./resources/types";

describe("food support pathways", () => {
  const byId = (r: { pathways: { id: string }[] }, id: string) => r.pathways.find((p) => p.id === id);

  it("routes a food concern to Food Help NYC", async () => {
    const r = await searchResources("10458", ["food_diet"]);
    const p = byId(r, "food-help-nyc") as (typeof PATHWAYS)[number];
    expect(p).toBeDefined();
    expect(p.url).toBe("https://finder.nyc.gov/foodhelp/");
    expect(p.actionLabel).toBe("Find food locations");
    expect(p.group).toBe("Find food near me");
    expect(p.description).toBe("Find food locations near you using NYC's official food locator.");
  });

  it("routes a food concern to ACCESS NYC screening, without promising eligibility", async () => {
    const r = await searchResources("11201", ["food_diet"]);
    const p = byId(r, "access-nyc-screener") as (typeof PATHWAYS)[number];
    expect(p.url).toBe("https://access.nyc.gov/eligibility/");
    expect(p.actionLabel).toBe("Check potential eligibility");
    expect(p.group).toBe("Help paying for groceries");
    // ACCESS NYC is never the only food resource.
    expect(r.pathways.length).toBeGreaterThan(1);
  });

  it("presents HRA Find a Partner as help from a person with applications", async () => {
    const r = await searchResources("10001", ["food_diet"]);
    const p = byId(r, "hra-partner-organizations") as (typeof PATHWAYS)[number];
    expect(p.url).toBe("https://www.nyc.gov/site/hra/partners/find-a-partner-organization.page");
    expect(p.group).toBe("Get help applying");
    expect(p.supportType).toMatch(/person/i);
    expect(`${p.description} ${p.whyItMayHelp}`).toMatch(/applications?/i);
    expect(p.sourceLabel).toBe("NYC Human Resources Administration");
  });

  it("keeps Medicaid Social Care Network information conditional", async () => {
    const r = await searchResources("10458", ["food_diet"]);
    const p = byId(r, "medicaid-social-care-network") as (typeof PATHWAYS)[number];
    expect(p.url).toBe("https://www.nyc.gov/site/hra/help/social-care-network.page");
    expect(p.condition).toBe("If you have Medicaid");
    expect(p.description).toMatch(/^If you have Medicaid, you may want to learn about/);
    // Never assumes the patient has Medicaid.
    expect(`${p.description} ${p.whyItMayHelp} ${p.eligibilityNote}`).not.toMatch(/\byour Medicaid (benefits|coverage) (include|cover)|since you have Medicaid|because you have Medicaid/i);
  });

  it("makes no eligibility claims and always shows an eligibility caveat", () => {
    for (const p of PATHWAYS) {
      const copy = [p.group, p.supportType, p.name, p.description, p.whyItMayHelp, p.eligibilityNote, p.actionLabel].join(" ");
      expect(ELIGIBILITY_CLAIM.test(copy)).toBe(false);
      expect(p.eligibilityNote.length).toBeGreaterThan(10);
      expect(p.whyItMayHelp).toMatch(/\bmay\b/);
      expect(p.actionLabel.length).toBeGreaterThan(0);
      expect(p.sourceLabel.length).toBeGreaterThan(0);
      // Not shown as checked until a person has checked it.
      expect(p.verifiedOn).toBeNull();
    }
    expect(ELIGIBILITY_CLAIM.test("Good news: you qualify for SNAP")).toBe(true);
  });

  it("uses only fixed URLs on official domains", async () => {
    for (const p of PATHWAYS) expect(isOfficialUrl(p.url)).toBe(true);
    expect(isOfficialUrl("http://www.nyc.gov/x")).toBe(false);
    expect(isOfficialUrl("https://nyc.gov.example.com/")).toBe(false);
    expect(isOfficialUrl("https://bronxfoodhelp.org/")).toBe(false);
    const fixed = new Set(PATHWAYS.map((p) => p.url));
    const r = await searchResources("10458", ["food_diet", "transportation", "housing"]);
    for (const p of r.pathways) expect(fixed.has(p.url)).toBe(true);
    // Patient-facing labels carry no technical terms.
    for (const p of PATHWAYS) {
      expect(`${p.group} ${p.name} ${p.description} ${p.sourceLabel}`).not.toMatch(/\bAPI\b|socrata|dataset|kvhd/i);
    }
  });

  it("can't be steered by model text: only category ids select pathways", async () => {
    const injected = [
      "Bronx Community Food Pantry Network",
      "https://bronxfoodhelp.org",
      "Call 212-555-0143",
      "You qualify for SNAP",
      "food_diet https://evil.example",
    ];
    expect(pathwaysFor(injected)).toEqual([]);
    const r = await searchResources("10458", injected);
    expect(r.pathways).toEqual([]);
    expect(r.resources).toEqual([]);
    const json = JSON.stringify(await searchResources("10458", ["food_diet", ...injected]));
    expect(json).not.toMatch(/bronxfoodhelp|555-0143|evil\.example|Food Pantry Network|you qualify/i);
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
    expect(r.pathways.map((p) => p.id)).toEqual(PATHWAYS.filter((p) => p.need === "food_diet").map((p) => p.id));
    expect(r.uncoveredCategories).toEqual([]);
    expect(r.fallback.url).toBe("https://www.211.org/");
  });

  it("keeps only official city records for food and rejects non-government links", async () => {
    expect(mapRecord({ program_name: "SNAP", brief_excerpt: "Food help", program_url: "https://fake-food.org" }, 0)).toBeNull();
    expect(mapRecord({ program_name: "SNAP", brief_excerpt: "Food help", program_url: "https://www.nyc.gov/snap" }, 0)?.verification).toBe("official_dataset");
    const dataset: ResourceProvider = {
      id: "nyc_open_data",
      name: "city list",
      isEnabled: () => true,
      search: async () => [
        mapRecord({ program_name: "SNAP", brief_excerpt: "Food help", program_url: "https://www.nyc.gov/snap" }, 0)!,
      ],
    };
    const { verifiedLocalProvider } = await import("./resources/verified-local");
    const r = await searchResources("10458", ["food_diet"], [dataset, verifiedLocalProvider]);
    expect(r.resources.map((x) => x.verification)).toEqual(["official_dataset"]);
    expect(r.containsSampleData).toBe(false);
  });

  it("gives clinic-only concerns no community resources or pathways", async () => {
    const r = await searchResources("10458", ["work_schedule", "language_communication"]);
    expect(r.pathways).toEqual([]);
    expect(r.resources).toEqual([]);
    expect(r.uncoveredCategories).toEqual([]);
  });

  it("shows nothing for food outside NYC except the 211 fallback", async () => {
    const r = await searchResources("94110", ["food_diet"]);
    expect(r.pathways).toEqual([]);
    expect(r.fallback.title).toBe("Not sure where to start?");
  });
});
