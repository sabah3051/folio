import { Router, type IRouter } from "express";
import { and, asc, eq } from "drizzle-orm";
import {
  db,
  caseTasksTable,
  essaysTable,
  studentProfilesTable,
} from "@workspace/db";
import {
  ListCaseTasksQueryParams,
  CreateCaseTaskBody,
  UpdateCaseTaskParams,
  UpdateCaseTaskBody,
  DeleteCaseTaskParams,
  GenerateCasePlanBody,
} from "@workspace/api-zod";
import { generateCaseworkerPlan } from "../lib/ai";

const router: IRouter = Router();

router.get("/case-tasks", async (req, res, next) => {
  try {
    const query = ListCaseTasksQueryParams.safeParse(req.query);
    if (!query.success) {
      res.status(400).json({ error: query.error.message });
      return;
    }

    const conditions = [];
    if (query.data.category) {
      conditions.push(eq(caseTasksTable.category, query.data.category));
    }
    if (query.data.status) {
      conditions.push(eq(caseTasksTable.status, query.data.status));
    }

    const rows =
      conditions.length > 0
        ? await db
            .select()
            .from(caseTasksTable)
            .where(and(...conditions))
            .orderBy(asc(caseTasksTable.dueDate), asc(caseTasksTable.id))
        : await db
            .select()
            .from(caseTasksTable)
            .orderBy(asc(caseTasksTable.dueDate), asc(caseTasksTable.id));

    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post("/case-tasks", async (req, res, next) => {
  try {
    const parsed = CreateCaseTaskBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const [created] = await db
      .insert(caseTasksTable)
      .values({
        title: parsed.data.title,
        description: parsed.data.description ?? "",
        category: parsed.data.category,
        status: parsed.data.status ?? "todo",
        priority: parsed.data.priority ?? "medium",
        dueDate: parsed.data.dueDate ?? null,
        schoolName: parsed.data.schoolName ?? null,
      })
      .returning();

    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.post("/case-tasks/generate-plan", async (req, res, next) => {
  try {
    const body = GenerateCasePlanBody.safeParse(req.body ?? {});
    if (!body.success) {
      res.status(400).json({ error: body.error.message });
      return;
    }

    const [[profile], existingTasks, essays] = await Promise.all([
      db.select().from(studentProfilesTable).limit(1),
      db.select().from(caseTasksTable),
      db.select().from(essaysTable),
    ]);

    req.log.info(
      { goalFocus: body.data.goalFocus },
      "Generating AI caseworker action plan",
    );

    const planned = await generateCaseworkerPlan(
      profile ?? null,
      existingTasks,
      essays,
      body.data.goalFocus,
    );

    if (planned.length === 0) {
      res.status(201).json([]);
      return;
    }

    const inserted = await db
      .insert(caseTasksTable)
      .values(
        planned.map((item) => ({
          title: item.title,
          description: item.description,
          category: item.category,
          status: "todo",
          priority: item.priority,
          dueDate: item.dueDate,
          schoolName: item.schoolName,
        })),
      )
      .returning();

    res.status(201).json(inserted);
  } catch (err) {
    next(err);
  }
});

router.patch("/case-tasks/:id", async (req, res, next) => {
  try {
    const params = UpdateCaseTaskParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: "Invalid task id" });
      return;
    }

    const body = UpdateCaseTaskBody.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: body.error.message });
      return;
    }

    const [existing] = await db
      .select()
      .from(caseTasksTable)
      .where(eq(caseTasksTable.id, params.data.id));

    if (!existing) {
      res.status(404).json({ error: "Task not found" });
      return;
    }

    const [updated] = await db
      .update(caseTasksTable)
      .set({
        title: body.data.title ?? existing.title,
        description: body.data.description ?? existing.description,
        category: body.data.category ?? existing.category,
        status: body.data.status ?? existing.status,
        priority: body.data.priority ?? existing.priority,
        dueDate:
          body.data.dueDate !== undefined ? body.data.dueDate : existing.dueDate,
        schoolName:
          body.data.schoolName !== undefined
            ? body.data.schoolName
            : existing.schoolName,
        updatedAt: new Date(),
      })
      .where(eq(caseTasksTable.id, existing.id))
      .returning();

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete("/case-tasks/:id", async (req, res, next) => {
  try {
    const params = DeleteCaseTaskParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: "Invalid task id" });
      return;
    }

    const [deleted] = await db
      .delete(caseTasksTable)
      .where(eq(caseTasksTable.id, params.data.id))
      .returning();

    if (!deleted) {
      res.status(404).json({ error: "Task not found" });
      return;
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
