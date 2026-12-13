import { db } from "@workspace/db";
import {
  studentProfilesTable,
  essaysTable,
  essayReviewsTable,
  caseTasksTable,
  counselorSessionsTable,
  counselorMessagesTable,
} from "@workspace/db";
import { logger } from "./logger";

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export async function ensureSeeded(): Promise<void> {
  const existingProfiles = await db.select().from(studentProfilesTable).limit(1);
  if (existingProfiles.length > 0) {
    return;
  }

  logger.info("Seeding initial Folio student workspace data");

  await db.insert(studentProfilesTable).values({
    fullName: "Maya Lin",
    graduationYear: 2027,
    intendedMajor: "Environmental Engineering & Public Policy",
    targetSchools: [
      "Stanford University",
      "UC Berkeley",
      "University of Michigan",
      "Swarthmore College",
    ],
    backgroundSummary:
      "First-generation student raised in a coastal town where seasonal flooding reshaped our neighborhood. Spent weekends helping my grandfather repair wooden fishing boats and translating town hall flood-mitigation meetings for neighbors.",
    activitiesSummary:
      "Founder of High School Watershed Watch (water-quality testing along local creeks), Varsity Cross Country captain, Part-time bakery cashier, Youth representative on the Municipal Climate Task Force.",
    voiceTone: "Reflective, vivid, grounded in concrete sensory details",
    firstGenStatus: true,
    financialAidNeeded: true,
  });

  const personalStatementText = `Every October, the tide crept two inches further up the concrete steps behind my grandfather's garage. Before I knew the term "king tide," I knew the rhythm of bailing out the crawlspace with a dented orange bucket while he checked the caulking on his wooden skiff.

At fourteen, I stopped seeing the water as an inconvenience and started mapping it. With a borrowed clipboard and a cheap turbidity tube, I walked the length of Cedar Creek after every storm, logging where storm drains backed up and which blocks stayed flooded longest. When I brought my hand-drawn map to a Tuesday night town hall, half the room was surprised a sophomore had measured the culverts; the other half needed someone to translate the city engineer's slides into Mandarin and Spanish.

That evening taught me that engineering is never only about concrete and drainage calculations. A seawall or bioswale succeeds only when the people living beside it trust the plan and help shape it. Over the next two years, four classmates and I turned my clipboard notes into Watershed Watch, partnering with middle school science classes to monitor runoff and present quarterly briefs to the city council.

I want to study environmental engineering alongside public policy because the hardest part of coastal resilience is rarely the math alone—it is building solutions that honor the neighborhoods they protect.`;

  const supplementalText = `In my hometown, municipal hearings often divide into two languages: technical hydrographs on the projector and lived worries from the back row. UC Berkeley's dual strength in Civil & Environmental Engineering and the Goldman School's public policy courses excites me because I want to become fluent in both.`;

  const [psEssay] = await db
    .insert(essaysTable)
    .values([
      {
        title: "Common App Personal Statement — Mapping the King Tide",
        essayType: "personal_statement",
        prompt:
          "Some students have a background, identity, interest, or talent that is so meaningful they believe their application would be incomplete without it. If this sounds like you, then please share your story.",
        content: personalStatementText,
        wordCount: countWords(personalStatementText),
        wordLimit: 650,
        status: "revising",
        targetSchool: "Common App (All Schools)",
      },
      {
        title: "Why Berkeley — Engineering Meets Public Trust",
        essayType: "supplemental",
        prompt:
          "Describe how you have taken advantage of a significant educational opportunity or worked to overcome an educational barrier you have faced.",
        content: supplementalText,
        wordCount: countWords(supplementalText),
        wordLimit: 350,
        status: "drafting",
        targetSchool: "UC Berkeley",
      },
    ])
    .returning();

  if (psEssay) {
    await db.insert(essayReviewsTable).values({
      essayId: psEssay.id,
      focusArea: "Full Critique — Voice & Narrative Arc",
      overallScore: 8,
      voiceScore: 9,
      narrativeScore: 8,
      specificityScore: 8,
      impactScore: 8,
      summary:
        "A grounded, authentic draft with an immediately memorable opening image. Your connection between hands-on neighborhood observation and civic translation gives the essay genuine distinction. To elevate it from strong to unforgettable, deepen one specific moment inside the town hall and expand the ending beyond a summary statement.",
      strengths: [
        "The opening sensory detail of the dented orange bucket and king tide anchors the reader immediately in a real place.",
        "Bridging technical water monitoring with translating city slides shows rare maturity and community awareness.",
        "Clear, natural prose without forced vocabulary or admissions clichés.",
      ],
      improvements: [
        "At ~235 words, you have room (up to 650) to slow down and show a single vivid scene from the town hall or a creek testing afternoon.",
        "The closing paragraph shifts slightly toward an abstract mission statement; end on a concrete image or reflection that echoes the opening.",
        "Show a moment of friction or skepticism you faced when launching Watershed Watch so your growth feels earned.",
      ],
      lineSuggestions: [
        {
          original:
            "That evening taught me that engineering is never only about concrete and drainage calculations.",
          suggestion:
            "Watching Mrs. Alvarez trace her street on my smudged creek map showed me that drainage calculations mean little until a neighbor can point to her own front porch.",
          rationale:
            "Replaces a general lesson statement with a specific human moment that proves the insight.",
        },
        {
          original:
            "I want to study environmental engineering alongside public policy because the hardest part of coastal resilience is rarely the math alone—it is building solutions that honor the neighborhoods they protect.",
          suggestion:
            "Next October, the tide will rise again—and I want to arrive not just with a bucket or a clipboard, but with the engineering training and policy fluency to help coastal towns design their own future.",
          rationale:
            "Circles back to the October tide motif from paragraph one for a more resonant, literary close.",
        },
      ],
    });
  }

  await db.insert(caseTasksTable).values([
    {
      title: "Finalize Common App Personal Statement to 580–640 words",
      description:
        "Expand the town hall translation scene and revise the closing paragraph based on the latest essayist critique.",
      category: "essay",
      status: "in_progress",
      priority: "high",
      dueDate: "2027-01-02",
      schoolName: "Common App",
    },
    {
      title: "Submit CSS Profile & verify fee waiver eligibility",
      description:
        "Confirm automatic College Board CSS Profile fee waiver and gather 2025 family tax transcripts for Stanford and Swarthmore.",
      category: "financial_aid",
      status: "todo",
      priority: "high",
      dueDate: "2027-01-10",
      schoolName: "Stanford University",
    },
    {
      title: "Send brag sheet & thank-you note to AP Environmental Science teacher",
      description:
        "Share your Watershed Watch brief and updated school list so Ms. Ramirez can tailor her recommendation letter.",
      category: "recommendations",
      status: "completed",
      priority: "medium",
      dueDate: "2026-12-10",
      schoolName: "All Schools",
    },
    {
      title: "Draft UC Personal Insight Question #2 (Creative / Analytical Side)",
      description:
        "Brainstorm an angle around boat-repair geometry or creek mapping for the 350-word UC PIQ.",
      category: "essay",
      status: "todo",
      priority: "medium",
      dueDate: "2027-01-18",
      schoolName: "UC Berkeley",
    },
  ]);

  const [session1, session2] = await db
    .insert(counselorSessionsTable)
    .values([
      {
        title: "Personal Statement Arc & Expanding the Town Hall Scene",
        persona: "essayist",
        essayId: psEssay?.id ?? null,
      },
      {
        title: "Balancing Reach & Target Schools for Environmental Engineering",
        persona: "counselor",
        essayId: null,
      },
    ])
    .returning();

  if (session1) {
    await db.insert(counselorMessagesTable).values([
      {
        sessionId: session1.id,
        role: "user",
        content:
          "My Common App draft is only around 235 words right now. Where should I expand without losing focus?",
      },
      {
        sessionId: session1.id,
        role: "assistant",
        content:
          "You already have a strong spine—the tide, the creek map, and the town hall translation—so you don't need a new topic, just deeper zoom into two moments:\n\n1. **Zoom into the Tuesday night town hall (120–150 words):** Let us hear one specific question a neighbor asked and what happened when you translated the city engineer's hydrograph into plain language. Admissions readers remember dialogue and small details.\n2. **Add one real setback in Watershed Watch (100–120 words):** What didn't work at first? Maybe a storm washed out your first sampling markers, or the council initially dismissed student data. Showing how you adapted proves resilience.\n\nIf you'd like, paste a few rough notes about that town hall night and we can shape a scene together.",
      },
    ]);
  }

  if (session2) {
    await db.insert(counselorMessagesTable).values([
      {
        sessionId: session2.id,
        role: "user",
        content:
          "As a first-gen student needing financial aid, how should I think about my current school list?",
      },
      {
        sessionId: session2.id,
        role: "assistant",
        content:
          "Your current four schools—Stanford, UC Berkeley, University of Michigan, and Swarthmore—are all academically strong for environmental engineering and policy, but right now the list leans heavily toward highly selective reaches.\n\nTwo caseworker-level priorities to protect both your admissions odds and your financial aid package:\n- **Add 2–3 strong target and likely schools with generous need-based aid or merit engineering scholarships** (for example, your in-state flagship or private universities known for meeting 100% of demonstrated need).\n- **Check out-of-state aid policies early:** Public flagships like Michigan and Berkeley can be less generous with out-of-state need-based aid unless you are a resident or qualify for specific scholarships.\n\nWant to run through your state residency and net-price priorities so we can round out a balanced 8-school list?",
      },
    ]);
  }
}
