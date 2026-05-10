import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import tripsRouter from "./trips";
import stopsRouter from "./stops";
import citiesRouter from "./cities";
import packingRouter from "./packing";
import notesRouter from "./notes";
import budgetRouter from "./budget";
import aiRouter from "./ai";
import publicRouter from "./public";
import dashboardRouter from "./dashboard";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(tripsRouter);
router.use(stopsRouter);
router.use(citiesRouter);
router.use(packingRouter);
router.use(notesRouter);
router.use(budgetRouter);
router.use(aiRouter);
router.use(publicRouter);
router.use(dashboardRouter);
router.use(adminRouter);

export default router;
