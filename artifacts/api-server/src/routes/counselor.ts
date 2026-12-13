import { Router, type IRouter } from "express";
import { asc, desc, eq } from "drizzle-orm";
import {
  db,
  counselorSessionsTable,
  counselorMessagesTable,
  studentProfilesTable,
  essaysTable,
} from "@workspace/db";
import {
  CreateCounselorSessionBody,
  GetCounselorSessionParams,
  DeleteCounselorSessionParams,
  SendCounselorMessageParams,
  SendCounselorMessageBody,
} from "@workspace/api-zod";
import { generateCounselorReply } from "../lib/ai";

const router: IRouter = Router();

router.get("/counselor/sessions", async (_req, res, next) => {
  try {
    const sessions = await db
      .select()
      .from(counselorSessionsTable)
      .orderBy(desc(counselorSessionsTable.updatedAt));
    res.json(sessions);
  } catch (err) {
    next(err);
  }
});

router.post("/counselor/sessions", async (req, res, next) => {
  try {
    const parsed = CreateCounselorSessionBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const [created] = await db
      .insert(counselorSessionsTable)
      .values({
        title: parsed.data.title,
        persona: parsed.data.persona,
        essayId: parsed.data.essayId ?? null,
      })
      .returning();

    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.get("/counselor/sessions/:id", async (req, res, next) => {
  try {
    const params = GetCounselorSessionParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: "Invalid session id" });
      return;
    }

    const [session] = await db
      .select()
      .from(counselorSessionsTable)
      .where(eq(counselorSessionsTable.id, params.data.id));

    if (!session) {
      res.status(404).json({ error: "Session not found" });
      return;
    }

    const messages = await db
      .select()
      .from(counselorMessagesTable)
      .where(eq(counselorMessagesTable.sessionId, session.id))
      .orderBy(asc(counselorMessagesTable.createdAt), asc(counselorMessagesTable.id));

    res.json({ session, messages });
  } catch (err) {
    next(err);
  }
});

router.delete("/counselor/sessions/:id", async (req, res, next) => {
  try {
    const params = DeleteCounselorSessionParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: "Invalid session id" });
      return;
    }

    const [deleted] = await db
      .delete(counselorSessionsTable)
      .where(eq(counselorSessionsTable.id, params.data.id))
      .returning();

    if (!deleted) {
      res.status(404).json({ error: "Session not found" });
      return;
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

router.post("/counselor/sessions/:id/messages", async (req, res, next) => {
  try {
    const params = SendCounselorMessageParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: "Invalid session id" });
      return;
    }

    const body = SendCounselorMessageBody.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: body.error.message });
      return;
    }

    const [session] = await db
      .select()
      .from(counselorSessionsTable)
      .where(eq(counselorSessionsTable.id, params.data.id));

    if (!session) {
      res.status(404).json({ error: "Session not found" });
      return;
    }

    const [history, [profile], linkedEssay] = await Promise.all([
      db
        .select()
        .from(counselorMessagesTable)
        .where(eq(counselorMessagesTable.sessionId, session.id))
        .orderBy(asc(counselorMessagesTable.createdAt), asc(counselorMessagesTable.id)),
      db.select().from(studentProfilesTable).limit(1),
      session.essayId
        ? db
            .select()
            .from(essaysTable)
            .where(eq(essaysTable.id, session.essayId))
            .then((rows) => rows[0] ?? null)
        : Promise.resolve(null),
    ]);

    const [userMessage] = await db
      .insert(counselorMessagesTable)
      .values({
        sessionId: session.id,
        role: "user",
        content: body.data.content,
      })
      .returning();

    req.log.info(
      { sessionId: session.id, persona: session.persona },
      "Generating AI counselor reply",
    );

    const replyText = await generateCounselorReply(
      session.persona,
      profile ?? null,
      linkedEssay,
      history,
      body.data.content,
    );

    const [assistantMessage] = await db
      .insert(counselorMessagesTable)
      .values({
        sessionId: session.id,
        role: "assistant",
        content: replyText,
      })
      .returning();

    await db
      .update(counselorSessionsTable)
      .set({ updatedAt: new Date() })
      .where(eq(counselorSessionsTable.id, session.id));

    res.status(201).json({ userMessage, assistantMessage });
  } catch (err) {
    next(err);
  }
});

export default router;
