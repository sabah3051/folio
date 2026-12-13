import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import profileRouter from "./profile";
import essaysRouter from "./essays";
import caseTasksRouter from "./case-tasks";
import counselorRouter from "./counselor";
import insightsRouter from "./insights";

const router: IRouter = Router();

router.use(healthRouter);
router.use(dashboardRouter);
router.use(profileRouter);
router.use(essaysRouter);
router.use(caseTasksRouter);
router.use(counselorRouter);
router.use(insightsRouter);

export default router;
