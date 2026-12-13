import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, studentProfilesTable } from "@workspace/db";
import { UpdateStudentProfileBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/profile", async (_req, res, next) => {
  try {
    const [existing] = await db.select().from(studentProfilesTable).limit(1);
    if (existing) {
      res.json(existing);
      return;
    }

    const [created] = await db
      .insert(studentProfilesTable)
      .values({
        fullName: "Student",
        graduationYear: 2027,
        intendedMajor: "Undecided",
        targetSchools: [],
        backgroundSummary: "",
        activitiesSummary: "",
        voiceTone: "Reflective and grounded",
        firstGenStatus: false,
        financialAidNeeded: false,
      })
      .returning();

    res.json(created);
  } catch (err) {
    next(err);
  }
});

router.put("/profile", async (req, res, next) => {
  try {
    const parsed = UpdateStudentProfileBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const [existing] = await db.select().from(studentProfilesTable).limit(1);
    const data = parsed.data;

    if (!existing) {
      const [created] = await db
        .insert(studentProfilesTable)
        .values({
          fullName: data.fullName,
          graduationYear: data.graduationYear,
          intendedMajor: data.intendedMajor,
          targetSchools: data.targetSchools,
          backgroundSummary: data.backgroundSummary,
          activitiesSummary: data.activitiesSummary,
          voiceTone: data.voiceTone,
          firstGenStatus: data.firstGenStatus ?? false,
          financialAidNeeded: data.financialAidNeeded ?? false,
          updatedAt: new Date(),
        })
        .returning();
      res.json(created);
      return;
    }

    const [updated] = await db
      .update(studentProfilesTable)
      .set({
        fullName: data.fullName,
        graduationYear: data.graduationYear,
        intendedMajor: data.intendedMajor,
        targetSchools: data.targetSchools,
        backgroundSummary: data.backgroundSummary,
        activitiesSummary: data.activitiesSummary,
        voiceTone: data.voiceTone,
        firstGenStatus: data.firstGenStatus ?? existing.firstGenStatus,
        financialAidNeeded: data.financialAidNeeded ?? existing.financialAidNeeded,
        updatedAt: new Date(),
      })
      .where(eq(studentProfilesTable.id, existing.id))
      .returning();

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;
