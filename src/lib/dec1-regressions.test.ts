import { describe, expect, it } from "vitest";
import * as F from "./eval/dec1-fixtures";
import { applyGuardrails, type GuardrailInput } from "./guardrails";
import { assembleQuestions } from "./question-assembly";
import { supportCategories } from "./resources/catalog";
import { supportSignals } from "./resources/signals";
import type { AiAnalysis, AnalysisResult } from "./schema";

const run = (raw: AiAnalysis, input: GuardrailInput): AnalysisResult => ({ ...applyGuardrails(raw, input), source: "live", redactions: 0 });
const labels = (ideas: { label: string }[]) => ideas.map((i) => i.label);
const allText = (r: AnalysisResult) =>
  JSON.stringify([r.steps, r.issues.map((i) => [i.whyItMayMatter, i.questionForCareTeam]), r.missingInformation, r.questions]);

describe("Dec1-T4: an explicit appointment/work conflict is patient-stated", () => {
  it("reproduction: clinic visit is Worth discussing, medication stays workable, quote preserved", () => {
    const r = run(F.t4Raw(), F.T4_INPUT);
    const sched = r.issues.find((i) => i.category === "work_schedule")!;
    expect(sched.certainty).toBe("PATIENT_STATED");
    expect(sched.evidence).toBe("The available clinic appointments overlap with my work schedule");
    expect(F.T4_INPUT.lifeContext).toContain(sched.evidence!);
    expect(sched.statedStepIds).toEqual(["step-2"]);
    expect(r.steps.map((s) => s.status)).toEqual(["workable", "discuss"]);
    // Clinic routing only: scheduling roles, no community or employment-rights resources.
    expect(r.personnel.map((p) => p.role)).toContain("Scheduling team");
    const signals = supportSignals(F.T4_INPUT.lifeContext);
    expect(signals).not.toContain("employer_leave");
    expect(signals).not.toContain("medical_trip");
    expect(supportCategories(r.resourceCategories, signals)).toEqual([]);
    expect(r.issues.map((i) => i.category)).toEqual(["work_schedule"]);
  });

  it.each([
    "My appointment times conflict with my job",
    "The clinic's hours clash with my work shift",
    "Every appointment they offered overlaps with my shifts at work",
  ])("paraphrase is patient-stated: %s", (quote) => {
    const r = run(F.t4Raw(quote), { ...F.T4_INPUT, lifeContext: `${quote}. Taking my medication is manageable.` });
    expect(r.issues[0].certainty).toBe("PATIENT_STATED");
    expect(r.steps[1].status).toBe("discuss");
  });

  it("a circumstance alone is not a stated barrier", () => {
    const r = run(F.t4Raw("I work until 6 PM"), { ...F.T4_INPUT, lifeContext: "I work until 6 PM." });
    expect(r.issues[0].certainty).not.toBe("PATIENT_STATED");
    expect(r.steps[1].status).not.toBe("discuss");
  });

  it("a selected topic alone is not a stated barrier", () => {
    const raw = F.t4Raw();
    raw.feasibilityIssues[0] = { ...raw.feasibilityIssues[0], evidenceSource: "selected_topic", evidence: "Work or scheduling", certainty: "PATIENT_STATED" };
    const r = run(raw, { ...F.T4_INPUT, lifeContext: "", selectedTopics: ["work_schedule"] });
    expect(r.issues[0]?.certainty).toBe("POSSIBLE");
  });

  it.each(["My work hours are flexible.", "Appointments do not conflict with my work.", "My appointments don't overlap with my job."])(
    "no scheduling concern when the patient says: %s",
    (lifeContext) => {
      const raw = F.t4Raw(lifeContext.replace(/\.$/, ""));
      raw.feasibilityIssues[0].evidenceSource = "selected_topic";
      raw.feasibilityIssues[0].evidence = "Work or scheduling";
      const r = run(raw, { ...F.T4_INPUT, lifeContext, selectedTopics: ["work_schedule"] });
      expect(r.issues.filter((i) => i.category === "work_schedule")).toEqual([]);
      const stated = run(F.t4Raw(lifeContext.replace(/\.$/, "")), { ...F.T4_INPUT, lifeContext });
      expect(stated.issues.every((i) => i.certainty !== "PATIENT_STATED")).toBe(true);
    },
  );
});

describe("Dec1-T6: monitor cost doesn't trigger a clinical-instruction audit", () => {
  it("reproduction: keeps the cost concern, drops the frequency/timing/readings clarification", () => {
    const r = run(F.t6Raw(), F.T6_INPUT);
    expect(r.steps.map((s) => s.status)).toEqual(["workable", "discuss"]);
    const cost = r.issues.find((i) => i.category === "equipment_cost")!;
    expect(cost.certainty).toBe("PATIENT_STATED");
    expect(cost.evidence).toBe("I need a blood pressure monitor, but I am worried I cannot afford one");
    expect(r.steps[1].isAmbiguous).toBe(false);
    expect(r.steps[1].clarificationNote).toBeNull();
    expect(r.missingInformation).toEqual([]);
    expect(r.questions.map((q) => q.text).join(" ")).not.toMatch(/how often|what times|readings/i);
    expect(r.steps[1].sourceText).toBe("Check my blood pressure at home");
    expect(r.steps[1].action).toBe("Check your blood pressure at home.");
  });

  it("keeps the four practical questions the patient picks", () => {
    const r = run(F.t6Raw(), F.T6_INPUT);
    const q = assembleQuestions(r, { "issue-1": labels(F.T6_IDEAS) }, {}, F.T6_INPUT.lifeContext);
    const texts = q.included.map((x) => x.text);
    for (const idea of F.T6_IDEAS) expect(texts).toContain(idea.question);
    expect(texts.join(" ")).not.toMatch(/how often|readings/i);
  });

  it("control: real instruction uncertainty still gets a question — with no supplied clinical detail", () => {
    const words = "I don't understand how often my care team wants me to check my blood pressure, and I need help clarifying their instructions";
    const input = { ...F.T6_INPUT, lifeContext: `${F.T6_INPUT.lifeContext} ${words}.` };
    for (const raw of [F.t6Raw({ instructionIssue: words }), F.t6Raw()]) {
      const r = run(raw, input);
      expect(r.questions.some((q) => /how often/i.test(q.text))).toBe(true);
      expect(allText(r)).not.toMatch(/\b(twice|three times|\d+ times|mmhg|\d{2,3}\/\d{2,3})\b/i);
    }
  });

  it("control: practical clarifications stay", () => {
    const raw = F.t6Raw();
    raw.missingInformation.push({
      stepId: "step-2",
      description: "It isn't clear where you could check your blood pressure if you don't have a monitor yet.",
      question: "Where could I get my blood pressure checked until I have a monitor?",
    });
    const r = run(raw, F.T6_INPUT);
    expect(r.missingInformation.map((m) => m.question)).toEqual(["Where could I get my blood pressure checked until I have a monitor?"]);
  });
});

describe("Dec1: generated questions merge into the patient's picks", () => {
  it("T1: one pantry-plan question; specialist and food-resource questions stay (3 selected)", () => {
    const r = run(F.t1Raw(), F.T1_INPUT);
    const q = assembleQuestions(r, { "issue-1": ["Plan around pantry foods"] }, {}, F.T1_INPUT.lifeContext);
    const texts = q.included.map((x) => x.text);
    expect(texts).toContain(F.T1_IDEAS[0].question);
    expect(texts).not.toContain("Can we talk about how to follow my nutrition plan with the foods I'm able to get?");
    expect(texts.some((t) => /nutrition specialist/.test(t))).toBe(true);
    expect(texts.some((t) => /food resources/.test(t))).toBe(true);
    expect(q.included).toHaveLength(3);
  });

  it("T4: five distinct scheduling picks; the generated other-times question is covered (5 selected)", () => {
    const r = run(F.t4Raw(), F.T4_INPUT);
    const q = assembleQuestions(r, { "issue-1": labels(F.T4_SCHEDULE_IDEAS) }, {}, F.T4_INPUT.lifeContext);
    expect(q.included.map((x) => x.text)).toEqual(F.T4_SCHEDULE_IDEAS.map((i) => i.question));
  });

  it("T5: four distinct transport picks; the broad rides-or-fares question is covered (4 selected)", () => {
    const r = run(F.t5Raw(), F.T5_INPUT);
    const q = assembleQuestions(r, { "issue-1": labels(F.T5_IDEAS) }, {}, F.T5_INPUT.lifeContext);
    expect(q.included.map((x) => x.text)).toEqual(F.T5_IDEAS.map((i) => i.question));
  });

  it("keeps a broader question when part of its request isn't covered", () => {
    const r = run(F.t5Raw(), F.T5_INPUT);
    const q = assembleQuestions(r, { "issue-1": ["Ride assistance", "Video visits"] }, {}, F.T5_INPUT.lifeContext);
    expect(q.included.map((x) => x.text)).toContain("Is there any help with rides or transit costs for my appointments?");
  });

  it("shared words or the same concern alone don't make questions duplicates", () => {
    const r = run(F.t4Raw(), F.T4_INPUT);
    const q = assembleQuestions(r, { "issue-1": ["Video visit"] }, {}, F.T4_INPUT.lifeContext);
    expect(q.included.map((x) => x.text)).toContain("Are there other appointment times available that don't overlap with my work schedule?");
  });

  it("keeps ids, deselection, and counts stable as ideas are added, removed, and re-picked", () => {
    const r = run(F.t4Raw(), F.T4_INPUT);
    const toggle = (picks: string[], l: string) => (picks.includes(l) ? picks.filter((x) => x !== l) : [...picks, l]);
    let picks: string[] = [];
    const choices: Record<string, boolean> = {};
    picks = toggle(picks, "Evening appointments");
    let q = assembleQuestions(r, { "issue-1": picks }, choices, "");
    const evening = q.included.find((x) => x.text === "Do you offer evening appointments?")!;
    choices[evening.id] = false; // patient unchecks it
    for (const l of ["Weekend appointments", "Video visit", "Weekend appointments", "Weekend appointments"]) picks = toggle(picks, l);
    q = assembleQuestions(r, { "issue-1": picks }, choices, "");
    expect(q.all.map((x) => x.id)).toEqual([...new Set(q.all.map((x) => x.id))]);
    expect(q.included.map((x) => x.id)).not.toContain(evening.id); // stays unchecked
    expect(q.all.filter((x) => x.text === "Are weekend appointments available?")).toHaveLength(1);
    for (let n = 0; n < 4; n++) picks = toggle(picks, "Video visit");
    q = assembleQuestions(r, { "issue-1": picks }, choices, "");
    expect(q.all.filter((x) => /video visit/.test(x.text))).toHaveLength(1);
    expect(q.included.length).toBe(q.included.filter((x) => q.all.includes(x)).length);
  });
});

import { isCoveredBy } from "./question-assembly";

describe("request coverage rule", () => {
  it("drops a broad question only when every request is covered", () => {
    expect(isCoveredBy("Is there any help with rides or transit costs?", ["Is there a ride service?", "Is there help paying bus fares?"])).toBe(true);
    expect(isCoveredBy("Is there any help with rides or transit costs?", ["Is there a ride service?"])).toBe(false);
  });
  it("never drops a question with a request it doesn't recognize", () => {
    expect(isCoveredBy("Are there evening appointments, and can I get a work note?", ["Do you offer evening appointments?"])).toBe(false);
    expect(isCoveredBy("Who should I call if I feel dizzy?", ["Do you offer evening appointments?"])).toBe(false);
  });
});
