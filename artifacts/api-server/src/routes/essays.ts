import { Router, type IRouter } from "express";
import { and, desc, eq } from "drizzle-orm";
import {
  db,
  essaysTable,
  essayReviewsTable,
  studentProfilesTable,
} from "@workspace/db";
import {
  ListEssaysQueryParams,
  CreateEssayBody,
  GetEssayParams,
  UpdateEssayParams,
  UpdateEssayBody,
  DeleteEssayParams,
  ReviewEssayParams,
  ReviewEssayBody,
  BrainstormEssayParams,
  BrainstormEssayBody,
} from "@workspace/api-zod";
import { countWords } from "../lib/seed";
import { generateEssayReview, generateBrainstormAngles } from "../lib/ai";

const router: IRouter = Router();

router.get("/essays", async (req, res, next) => {
  try {
    const query = ListEssaysQueryParams.safeParse(req.query);
    if (!query.success) {
      res.status(400).json({ error: query.error.message });
      return;
    }

    const conditions = [];
    if (query.data.status) {
      conditions.push(eq(essaysTable.status, query.data.status));
    }
    if (query.data.essayType) {
      conditions.push(eq(essaysTable.essayType, query.data.essayType));
    }

    const rows =
      conditions.length > 0
        ? await db
            .select()
            .from(essaysTable)
            .where(and(...conditions))
            .orderBy(desc(essaysTable.updatedAt))
        : await db
            .select()
            .from(essaysTable)
            .orderBy(desc(essaysTable.updatedAt));

    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post("/essays", async (req, res, next) => {
  try {
    const parsed = CreateEssayBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const content = parsed.data.content ?? "";
    const [created] = await db
      .insert(essaysTable)
      .values({
        title: parsed.data.title,
        essayType: parsed.data.essayType,
        prompt: parsed.data.prompt,
        content,
        wordCount: countWords(content),
        wordLimit: parsed.data.wordLimit ?? 650,
        status: parsed.data.status ?? (content.trim() ? "drafting" : "brainstorming"),
        targetSchool: parsed.data.targetSchool ?? null,
      })
      .returning();

    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.get("/essays/:id", async (req, res, next) => {
  try {
    const params = GetEssayParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: "Invalid essay id" });
      return;
    }

    const [essay] = await db
      .select()
      .from(essaysTable)
      .where(eq(essaysTable.id, params.data.id));

    if (!essay) {
      res.status(404).json({ error: "Essay not found" });
      return;
    }

    const reviews = await db
      .select()
      .from(essayReviewsTable)
      .where(eq(essayReviewsTable.essayId, essay.id))
      .orderBy(desc(essayReviewsTable.createdAt));

    res.json({ essay, reviews });
  } catch (err) {
    next(err);
  }
});

router.patch("/essays/:id", async (req, res, next) => {
  try {
    const params = UpdateEssayParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: "Invalid essay id" });
      return;
    }

    const body = UpdateEssayBody.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: body.error.message });
      return;
    }

    const [existing] = await db
      .select()
      .from(essaysTable)
      .where(eq(essaysTable.id, params.data.id));

    if (!existing) {
      res.status(404).json({ error: "Essay not found" });
      return;
    }

    const nextContent = body.data.content ?? existing.content;
    const [updated] = await db
      .update(essaysTable)
      .set({
        title: body.data.title ?? existing.title,
        essayType: body.data.essayType ?? existing.essayType,
        prompt: body.data.prompt ?? existing.prompt,
        content: nextContent,
        wordCount: countWords(nextContent),
        wordLimit: body.data.wordLimit ?? existing.wordLimit,
        status: body.data.status ?? existing.status,
        targetSchool:
          body.data.targetSchool !== undefined
            ? body.data.targetSchool
            : existing.targetSchool,
        updatedAt: new Date(),
      })
      .where(eq(essaysTable.id, existing.id))
      .returning();

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete("/essays/:id", async (req, res, next) => {
  try {
    const params = DeleteEssayParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: "Invalid essay id" });
      return;
    }

    const [deleted] = await db
      .delete(essaysTable)
      .where(eq(essaysTable.id, params.data.id))
      .returning();

    if (!deleted) {
      res.status(404).json({ error: "Essay not found" });
      return;
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

router.post("/essays/:id/review", async (req, res, next) => {
  try {
    const params = ReviewEssayParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: "Invalid essay id" });
      return;
    }

    const body = ReviewEssayBody.safeParse(req.body ?? {});
    if (!body.success) {
      res.status(400).json({ error: body.error.message });
      return;
    }

    const [essay] = await db
      .select()
      .from(essaysTable)
      .where(eq(essaysTable.id, params.data.id));

    if (!essay) {
      res.status(404).json({ error: "Essay not found" });
      return;
    }

    const [profile] = await db.select().from(studentProfilesTable).limit(1);
    const focusArea = body.data.focusArea?.trim() || "Full Critique — Voice, Structure & Impact";

    req.log.info({ essayId: essay.id, focusArea }, "Generating AI essay review");
    const aiReview = await generateEssayReview(profile ?? null, essay, focusArea);

    const [savedReview] = await db
      .insert(essayReviewsTable)
      .values({
        essayId: essay.id,
        focusArea,
        overallScore: aiReview.overallScore,
        voiceScore: aiReview.voiceScore,
        narrativeScore: aiReview.narrativeScore,
        specificityScore: aiReview.specificityScore,
        impactScore: aiReview.impactScore,
        summary: aiReview.summary,
        strengths: aiReview.strengths,
        improvements: aiReview.improvements,
        lineSuggestions: aiReview.lineSuggestions,
      })
      .returning();

    res.status(201).json(savedReview);
  } catch (err) {
    next(err);
  }
});

router.post("/essays/:id/brainstorm", async (req, res, next) => {
  try {
    const params = BrainstormEssayParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: "Invalid essay id" });
      return;
    }

    const body = BrainstormEssayBody.safeParse(req.body ?? {});
    if (!body.success) {
      res.status(400).json({ error: body.error.message });
      return;
    }

    const [essay] = await db
      .select()
      .from(essaysTable)
      .where(eq(essaysTable.id, params.data.id));

    if (!essay) {
      res.status(404).json({ error: "Essay not found" });
      return;
    }

    const [profile] = await db.select().from(studentProfilesTable).limit(1);
    req.log.info({ essayId: essay.id }, "Generating AI essay brainstorm angles");
    const angles = await generateBrainstormAngles(
      profile ?? null,
      essay,
      body.data.seedIdea,
    );

    res.json({ angles });
  } catch (err) {
    next(err);
  }
});

export default router;
