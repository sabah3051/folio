import { Router, type IRouter } from "express";
import { desc } from "drizzle-orm";
import { db } from "@workspace/db";
import {
  essaysTable,
  caseTasksTable,
  counselorSessionsTable,
} from "@workspace/db";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res, next) => {
  try {
    const [essays, tasks, sessions] = await Promise.all([
      db.select().from(essaysTable).orderBy(desc(essaysTable.updatedAt)),
      db.select().from(caseTasksTable).orderBy(desc(caseTasksTable.updatedAt)),
      db
        .select()
        .from(counselorSessionsTable)
        .orderBy(desc(counselorSessionsTable.updatedAt)),
    ]);

    const essaysByStatus = {
      brainstorming: 0,
      drafting: 0,
      revising: 0,
      polished: 0,
    };

    let totalWordsWritten = 0;
    for (const essay of essays) {
      totalWordsWritten += essay.wordCount;
      if (essay.status in essaysByStatus) {
        essaysByStatus[essay.status as keyof typeof essaysByStatus] += 1;
      }
    }

    const completedTasks = tasks.filter((t) => t.status === "completed").length;
    const totalTasks = tasks.length;

    const upcomingTasks = tasks
      .filter((t) => t.status !== "completed")
      .sort((a, b) => {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      })
      .slice(0, 5);

    const essayWeight =
      essays.length === 0
        ? 0
        : Math.round(
            (essays.reduce((sum, e) => {
              if (e.status === "polished") return sum + 1;
              if (e.status === "revising") return sum + 0.72;
              if (e.status === "drafting") return sum + 0.42;
              return sum + 0.18;
            }, 0) /
              essays.length) *
              60,
          );

    const taskWeight =
      totalTasks === 0 ? 20 : Math.round((completedTasks / totalTasks) * 40);

    const readinessScore = Math.min(100, essayWeight + taskWeight);

    res.json({
      readinessScore,
      totalEssays: essays.length,
      totalWordsWritten,
      essaysByStatus,
      completedTasks,
      totalTasks,
      upcomingTasks,
      recentEssays: essays.slice(0, 4),
      recentSessions: sessions.slice(0, 3),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
