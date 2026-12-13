import { openai } from "@workspace/integrations-openai-ai-server";
import type {
  StudentProfileRow,
  EssayRow,
  CaseTaskRow,
  CounselorMessageRow,
  LineSuggestionRecord,
} from "@workspace/db";

const MODEL = "gpt-6.1-sol";
const MAX_COMPLETION_TOKENS = 8192;

function formatProfileContext(profile: StudentProfileRow | null): string {
  if (!profile) {
    return "No student profile provided yet.";
  }
  return [
    `Student: ${profile.fullName} (Class of ${profile.graduationYear})`,
    `Intended Major: ${profile.intendedMajor}`,
    `Target Schools: ${profile.targetSchools.join(", ") || "Not specified"}`,
    `First-Generation: ${profile.firstGenStatus ? "Yes" : "No"}`,
    `Financial Aid Needed: ${profile.financialAidNeeded ? "Yes" : "No"}`,
    `Preferred Writing Voice: ${profile.voiceTone}`,
    `Background: ${profile.backgroundSummary || "Not specified"}`,
    `Activities: ${profile.activitiesSummary || "Not specified"}`,
  ].join("\n");
}

function parseJsonObject<T>(raw: string): T {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned) as T;
}

export interface GeneratedEssayReview {
  overallScore: number;
  voiceScore: number;
  narrativeScore: number;
  specificityScore: number;
  impactScore: number;
  summary: string;
  strengths: string[];
  improvements: string[];
  lineSuggestions: LineSuggestionRecord[];
}

function clampScore(value: unknown, fallback = 7): number {
  const n = typeof value === "number" ? Math.round(value) : Number(value);
  if (Number.isNaN(n)) return fallback;
  return Math.max(1, Math.min(10, n));
}

export async function generateEssayReview(
  profile: StudentProfileRow | null,
  essay: EssayRow,
  focusArea: string,
): Promise<GeneratedEssayReview> {
  const systemPrompt = `You are an elite, deeply empathetic college admissions essayist and former selective university reader.
Your job is to give honest, concrete, encouraging, craft-focused feedback that preserves the student's authentic voice—never turning their essay into generic AI prose.

Respond ONLY with valid JSON matching this exact structure:
{
  "overallScore": number (1-10 integer),
  "voiceScore": number (1-10 integer),
  "narrativeScore": number (1-10 integer),
  "specificityScore": number (1-10 integer),
  "impactScore": number (1-10 integer),
  "summary": "2-3 sentence editorial summary of what works and the highest-leverage revision",
  "strengths": ["specific strength 1", "specific strength 2", "specific strength 3"],
  "improvements": ["specific actionable improvement 1", "specific actionable improvement 2", "specific actionable improvement 3"],
  "lineSuggestions": [
    {
      "original": "exact sentence or phrase quoted from the student's draft (or if draft is empty, a note about the opening)",
      "suggestion": "a sharper, more vivid alternative that keeps the student's voice",
      "rationale": "brief 1-sentence explanation of why this works better"
    }
  ]
}`;

  const userPrompt = `Student Context:
${formatProfileContext(profile)}

Essay Details:
- Title: ${essay.title}
- Type: ${essay.essayType}
- Target School: ${essay.targetSchool ?? "General / Common App"}
- Prompt: ${essay.prompt}
- Word Count: ${essay.wordCount} / ${essay.wordLimit}
- Requested Focus Area: ${focusArea}

Student Draft:
${essay.content.trim() || "(The draft is currently empty. Give constructive guidance on how to start based on the prompt and student profile, with scores reflecting an initial outline stage.)"}`;

  const response = await openai.chat.completions.create({
    model: MODEL,
    max_completion_tokens: MAX_COMPLETION_TOKENS,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  const parsed = parseJsonObject<Partial<GeneratedEssayReview>>(content);

  return {
    overallScore: clampScore(parsed.overallScore, 7),
    voiceScore: clampScore(parsed.voiceScore, 7),
    narrativeScore: clampScore(parsed.narrativeScore, 7),
    specificityScore: clampScore(parsed.specificityScore, 7),
    impactScore: clampScore(parsed.impactScore, 7),
    summary:
      typeof parsed.summary === "string" && parsed.summary.trim()
        ? parsed.summary.trim()
        : "Your draft shows promise. Focus on grounding your insights in specific scenes and sensory details.",
    strengths: Array.isArray(parsed.strengths)
      ? parsed.strengths.filter((s): s is string => typeof s === "string").slice(0, 5)
      : [],
    improvements: Array.isArray(parsed.improvements)
      ? parsed.improvements.filter((s): s is string => typeof s === "string").slice(0, 5)
      : [],
    lineSuggestions: Array.isArray(parsed.lineSuggestions)
      ? parsed.lineSuggestions
          .filter(
            (item): item is LineSuggestionRecord =>
              Boolean(
                item &&
                  typeof item.original === "string" &&
                  typeof item.suggestion === "string" &&
                  typeof item.rationale === "string",
              ),
          )
          .slice(0, 4)
      : [],
  };
}

export interface GeneratedBrainstormAngle {
  title: string;
  hook: string;
  arc: string;
  whyItWorks: string;
}

export async function generateBrainstormAngles(
  profile: StudentProfileRow | null,
  essay: EssayRow,
  seedIdea?: string,
): Promise<GeneratedBrainstormAngle[]> {
  const systemPrompt = `You are a gifted personal statement essayist helping a high school student discover memorable, authentic angles for their college essay.
Avoid clichés. Ground every angle in specific moments, tensions, and personal growth.

Respond ONLY with valid JSON matching this exact structure:
{
  "angles": [
    {
      "title": "Short evocative angle name (4-7 words)",
      "hook": "A vivid 1-2 sentence opening hook the student could adapt",
      "arc": "2-3 sentence summary of how the narrative unfolds from scene to reflection",
      "whyItWorks": "1-2 sentences explaining why admissions officers would remember this angle"
    }
  ]
}
Provide 3 distinct angles.`;

  const userPrompt = `Student Context:
${formatProfileContext(profile)}

Essay Details:
- Title: ${essay.title}
- Type: ${essay.essayType}
- Target School: ${essay.targetSchool ?? "General / Common App"}
- Prompt: ${essay.prompt}
- Word Limit: ${essay.wordLimit}
- Existing Draft Excerpt: ${essay.content.trim().slice(0, 600) || "(None yet)"}
- Student Seed Idea / Memory: ${seedIdea?.trim() || "(None provided — draw from student profile and prompt)"}`;

  const response = await openai.chat.completions.create({
    model: MODEL,
    max_completion_tokens: MAX_COMPLETION_TOKENS,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  const parsed = parseJsonObject<{ angles?: GeneratedBrainstormAngle[] }>(content);

  if (!Array.isArray(parsed.angles)) {
    return [];
  }

  return parsed.angles
    .filter(
      (a): a is GeneratedBrainstormAngle =>
        Boolean(
          a &&
            typeof a.title === "string" &&
            typeof a.hook === "string" &&
            typeof a.arc === "string" &&
            typeof a.whyItWorks === "string",
        ),
    )
    .slice(0, 4);
}

export interface GeneratedCaseTaskItem {
  title: string;
  description: string;
  category:
    | "essay"
    | "financial_aid"
    | "recommendations"
    | "testing"
    | "deadline"
    | "campus_fit";
  priority: "low" | "medium" | "high";
  dueDate: string | null;
  schoolName: string | null;
}

const VALID_CATEGORIES = new Set([
  "essay",
  "financial_aid",
  "recommendations",
  "testing",
  "deadline",
  "campus_fit",
]);

const VALID_PRIORITIES = new Set(["low", "medium", "high"]);

export async function generateCaseworkerPlan(
  profile: StudentProfileRow | null,
  existingTasks: CaseTaskRow[],
  essays: EssayRow[],
  goalFocus?: string,
): Promise<GeneratedCaseTaskItem[]> {
  const today = new Date().toISOString().slice(0, 10);

  const systemPrompt = `You are a proactive, warm, organized college access caseworker.
You help students stay on top of deadlines, financial aid / FAFSA / CSS Profile, fee waivers, recommendation letters, essays, and school research without feeling overwhelmed.
Today's date is ${today}.

Respond ONLY with valid JSON matching this exact structure:
{
  "tasks": [
    {
      "title": "Clear, actionable task title (under 80 chars)",
      "description": "1-2 sentences explaining the exact next step and why it matters",
      "category": "essay" | "financial_aid" | "recommendations" | "testing" | "deadline" | "campus_fit",
      "priority": "low" | "medium" | "high",
      "dueDate": "YYYY-MM-DD" or null,
      "schoolName": "Specific school name or 'All Schools'" or null
    }
  ]
}
Generate 4 concrete, non-duplicate tasks tailored to this student.`;

  const existingTitles = existingTasks.map((t) => `- ${t.title} (${t.status})`).join("\n");
  const essaySummary = essays
    .map((e) => `- ${e.title} [${e.status}, ${e.wordCount}/${e.wordLimit} words]`)
    .join("\n");

  const userPrompt = `Student Profile:
${formatProfileContext(profile)}

Current Essays:
${essaySummary || "None yet"}

Existing Tasks (do not duplicate these):
${existingTitles || "None yet"}

Requested Focus: ${goalFocus?.trim() || "Well-rounded next steps across essays, financial aid, and deadlines"}`;

  const response = await openai.chat.completions.create({
    model: MODEL,
    max_completion_tokens: MAX_COMPLETION_TOKENS,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  const parsed = parseJsonObject<{ tasks?: Array<Record<string, unknown>> }>(content);

  if (!Array.isArray(parsed.tasks)) {
    return [];
  }

  return parsed.tasks
    .filter((t) => typeof t.title === "string" && t.title.trim().length > 0)
    .slice(0, 5)
    .map((t) => ({
      title: String(t.title).trim(),
      description: typeof t.description === "string" ? t.description.trim() : "",
      category: (VALID_CATEGORIES.has(String(t.category))
        ? String(t.category)
        : "deadline") as GeneratedCaseTaskItem["category"],
      priority: (VALID_PRIORITIES.has(String(t.priority))
        ? String(t.priority)
        : "medium") as GeneratedCaseTaskItem["priority"],
      dueDate:
        typeof t.dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(t.dueDate)
          ? t.dueDate
          : null,
      schoolName:
        typeof t.schoolName === "string" && t.schoolName.trim()
          ? t.schoolName.trim()
          : null,
    }));
}

export async function generateCounselorReply(
  persona: string,
  profile: StudentProfileRow | null,
  essay: EssayRow | null,
  history: CounselorMessageRow[],
  userMessage: string,
): Promise<string> {
  const personaDescriptions: Record<string, string> = {
    counselor:
      "You are a warm, strategic College Admissions Counselor. You help students clarify their narrative, choose balanced reach/target/likely schools, align their activities with intended majors, and approach admissions with calm confidence.",
    caseworker:
      "You are an attentive College Access Caseworker. You help students break down overwhelming logistics into manageable steps: FAFSA/CSS Profile, application fee waivers, first-gen support programs, recommendation letter timelines, transcripts, and scholarship deadlines.",
    essayist:
      "You are a thoughtful Personal Statement Essayist and writing mentor. You help students unearth specific memories, sharpen openings, deepen reflection, and revise line by line without ever overwriting their authentic voice.",
  };

  const essayContext = essay
    ? `\nLinked Essay:\n- Title: ${essay.title}\n- Prompt: ${essay.prompt}\n- Status: ${essay.status} (${essay.wordCount}/${essay.wordLimit} words)\n- Current Draft:\n${essay.content.trim() || "(Empty draft)"}\n`
    : "";

  const systemPrompt = `${personaDescriptions[persona] ?? personaDescriptions.counselor}

Keep responses clear, warm, practical, and well-structured (use short paragraphs or concise bullet points when helpful). End with one thoughtful follow-up question or concrete next step. Do not use emojis.

Student Profile:
${formatProfileContext(profile)}
${essayContext}`;

  const messages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
    { role: "system", content: systemPrompt },
    ...history.slice(-16).map((m) => ({
      role: (m.role === "assistant" ? "assistant" : "user") as "user" | "assistant",
      content: m.content,
    })),
    { role: "user", content: userMessage },
  ];

  const response = await openai.chat.completions.create({
    model: MODEL,
    max_completion_tokens: MAX_COMPLETION_TOKENS,
    messages,
  });

  return (
    response.choices[0]?.message?.content?.trim() ||
    "I'm here to help. Could you share a bit more about what you'd like to work through next?"
  );
}

export interface GeneratedInsightRecommendation {
  name: string;
  fitReason: string;
  nextStep: string;
}

export interface GeneratedCategoryInsight {
  serviceId: string;
  categoryLabel: string;
  matchSummary: string;
  recommendations: GeneratedInsightRecommendation[];
}

export interface GeneratedApplicantInsights {
  applicantLevel: "undergraduate" | "graduate";
  profileSummary: string;
  categories: GeneratedCategoryInsight[];
}

const SERVICE_CATALOG = [
  { id: "scholarships", label: "Scholarships" },
  { id: "programs", label: "Programs" },
  { id: "internships", label: "Internships" },
  { id: "fellowships", label: "Fellowships" },
  { id: "test-prep", label: "Test Preparation Programs" },
  { id: "refugee-casework", label: "Refugee Asylum Casework Services" },
  { id: "immigrant-casework", label: "Immigrant Casework Services" },
  { id: "essay-assistant", label: "Essay Assistant" },
];

export async function generateApplicantInsights(params: {
  applicantLevel: "undergraduate" | "graduate";
  query: string;
  profile: StudentProfileRow | null;
  resumeFileName: string | null;
  resumeContent: string;
  transcriptFileName: string | null;
  transcriptContent: string;
}): Promise<GeneratedApplicantInsights> {
  const {
    applicantLevel,
    query,
    profile,
    resumeFileName,
    resumeContent,
    transcriptFileName,
    transcriptContent,
  } = params;

  const levelGuidance =
    applicantLevel === "graduate"
      ? "The applicant is a PROSPECTIVE GRADUATE SCHOOL applicant (Master's, PhD, JD, MD, JD/PhD, MD/PhD, MPP, MBA, etc.). Tailor every single recommendation to graduate-level opportunities: e.g., NSF GRFP, NIH MSTP / F30 (for MD/PhD), dual-degree law & research fellowships (for JD/PhD), Paul & Daisy Soros Fellowships for New Americans, Fulbright, Knight-Hennessy, Ford Foundation, GEM Fellowship, GRE/LSAT/MCAT/GMAT free prep (Khan Academy MCAT, LawHub, ETS/Magoosh fee waivers), graduate research/policy internships, Statement of Purpose & Personal History Statement guidance, and graduate fee waivers / refugee & immigrant graduate advising."
      : "The applicant is a PROSPECTIVE UNDERGRADUATE applicant (high school or transfer student). Tailor every single recommendation to undergraduate-level opportunities: e.g., QuestBridge, Gates Scholarship, Jack Kent Cooke, LEDA, MITES, Telluride TASS, Bank of America Student Leaders, NASA OSTEM, Khan Academy SAT / Schoolhouse.world free prep, Common App & UC PIQ personal statement angles, and undergraduate financial aid / refugee & immigrant casework.";

  const systemPrompt = `You are Folio's senior college & graduate admissions counselor, caseworker, and essayist.
${levelGuidance}

Analyze the applicant's search query, uploaded resume (if any), uploaded transcript (if any), and saved profile.
Return personalized, concrete, real-world insights mapped to ALL 8 Folio service categories below, prioritizing categories most relevant to the user's query first while covering all 8:
${SERVICE_CATALOG.map((c) => `- serviceId: "${c.id}", categoryLabel: "${c.label}"`).join("\n")}

Respond ONLY with valid JSON matching this exact structure:
{
  "profileSummary": "2-3 sentence synthesis of the applicant's academic profile, coursework/GPA/experience highlights (referencing uploaded resume/transcript details when provided), and strongest positioning.",
  "categories": [
    {
      "serviceId": "scholarships",
      "categoryLabel": "Scholarships",
      "matchSummary": "1-2 sentences explaining how this applicant's background and goals match this category.",
      "recommendations": [
        {
          "name": "Specific real program, scholarship, fellowship, prep resource, or essay strategy",
          "fitReason": "1 concise sentence explaining why this specifically fits the applicant's transcript/resume/query",
          "nextStep": "1 concrete actionable next step"
        }
      ]
    }
  ]
}
Include 2 to 3 specific recommendations per category. Do not use emojis.`;

  const userPrompt = [
    `Applicant Level: ${applicantLevel.toUpperCase()}`,
    `Search Query: ${query.trim() || "(General opportunity scan across all categories)"}`,
    `\nSaved Folio Profile:\n${formatProfileContext(profile)}`,
    resumeContent.trim()
      ? `\nUploaded Resume (${resumeFileName ?? "resume"}):\n${resumeContent.trim().slice(0, 12000)}`
      : "\nUploaded Resume: None provided",
    transcriptContent.trim()
      ? `\nUploaded Transcript (${transcriptFileName ?? "transcript"}):\n${transcriptContent.trim().slice(0, 12000)}`
      : "\nUploaded Transcript: None provided",
  ].join("\n");

  const response = await openai.chat.completions.create({
    model: MODEL,
    max_completion_tokens: MAX_COMPLETION_TOKENS,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  });

  const raw = response.choices[0]?.message?.content ?? "{}";
  const parsed = parseJsonObject<Partial<GeneratedApplicantInsights>>(raw);

  const validIds = new Set(SERVICE_CATALOG.map((c) => c.id));
  const labelMap = new Map(SERVICE_CATALOG.map((c) => [c.id, c.label]));

  const categories: GeneratedCategoryInsight[] = Array.isArray(parsed.categories)
    ? parsed.categories
        .filter((c): c is GeneratedCategoryInsight => Boolean(c && validIds.has(c.serviceId)))
        .map((c) => ({
          serviceId: c.serviceId,
          categoryLabel: labelMap.get(c.serviceId) ?? c.categoryLabel,
          matchSummary:
            typeof c.matchSummary === "string" && c.matchSummary.trim()
              ? c.matchSummary.trim()
              : "Tailored opportunities aligned with your applicant profile.",
          recommendations: Array.isArray(c.recommendations)
            ? c.recommendations
                .filter(
                  (r): r is GeneratedInsightRecommendation =>
                    Boolean(
                      r &&
                        typeof r.name === "string" &&
                        typeof r.fitReason === "string" &&
                        typeof r.nextStep === "string",
                    ),
                )
                .slice(0, 3)
            : [],
        }))
    : [];

  return {
    applicantLevel,
    profileSummary:
      typeof parsed.profileSummary === "string" && parsed.profileSummary.trim()
        ? parsed.profileSummary.trim()
        : `Personalized ${applicantLevel} admissions insights generated from your query and documents.`,
    categories,
  };
}
