import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

export interface LineSuggestionRecord {
  original: string;
  suggestion: string;
  rationale: string;
}

export const studentProfilesTable = pgTable("student_profiles", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  graduationYear: integer("graduation_year").notNull(),
  intendedMajor: text("intended_major").notNull(),
  targetSchools: jsonb("target_schools").$type<string[]>().notNull().default([]),
  backgroundSummary: text("background_summary").notNull().default(""),
  activitiesSummary: text("activities_summary").notNull().default(""),
  voiceTone: text("voice_tone").notNull().default("reflective and grounded"),
  firstGenStatus: boolean("first_gen_status").notNull().default(false),
  financialAidNeeded: boolean("financial_aid_needed").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const essaysTable = pgTable("essays", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  essayType: text("essay_type").notNull(),
  prompt: text("prompt").notNull(),
  content: text("content").notNull().default(""),
  wordCount: integer("word_count").notNull().default(0),
  wordLimit: integer("word_limit").notNull().default(650),
  status: text("status").notNull().default("drafting"),
  targetSchool: text("target_school"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const essayReviewsTable = pgTable("essay_reviews", {
  id: serial("id").primaryKey(),
  essayId: integer("essay_id")
    .notNull()
    .references(() => essaysTable.id, { onDelete: "cascade" }),
  focusArea: text("focus_area").notNull(),
  overallScore: integer("overall_score").notNull(),
  voiceScore: integer("voice_score").notNull(),
  narrativeScore: integer("narrative_score").notNull(),
  specificityScore: integer("specificity_score").notNull(),
  impactScore: integer("impact_score").notNull(),
  summary: text("summary").notNull(),
  strengths: jsonb("strengths").$type<string[]>().notNull().default([]),
  improvements: jsonb("improvements").$type<string[]>().notNull().default([]),
  lineSuggestions: jsonb("line_suggestions")
    .$type<LineSuggestionRecord[]>()
    .notNull()
    .default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const caseTasksTable = pgTable("case_tasks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  category: text("category").notNull(),
  status: text("status").notNull().default("todo"),
  priority: text("priority").notNull().default("medium"),
  dueDate: text("due_date"),
  schoolName: text("school_name"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const counselorSessionsTable = pgTable("counselor_sessions", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  persona: text("persona").notNull(),
  essayId: integer("essay_id").references(() => essaysTable.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const counselorMessagesTable = pgTable("counselor_messages", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id")
    .notNull()
    .references(() => counselorSessionsTable.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type StudentProfileRow = typeof studentProfilesTable.$inferSelect;
export type EssayRow = typeof essaysTable.$inferSelect;
export type EssayReviewRow = typeof essayReviewsTable.$inferSelect;
export type CaseTaskRow = typeof caseTasksTable.$inferSelect;
export type CounselorSessionRow = typeof counselorSessionsTable.$inferSelect;
export type CounselorMessageRow = typeof counselorMessagesTable.$inferSelect;
