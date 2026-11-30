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
    expect(g.interactions).toHaveLength(1);
    expect(g.steps.find((s) => s.id === "step-4")?.status).toBe("workable");
    expect(g.steps.find((s) => s.id === "step-5")?.status).toBe("discuss");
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
    expect(first.map((x) => x.id)).toEqual(["c1", "c3", "c4", "c5", "s1"]);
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
      expect(r.resources.length).toBeGreaterThan(0);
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
