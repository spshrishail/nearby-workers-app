import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import workersRouter from "./workers";
import postsRouter from "./posts";
import notificationsRouter from "./notifications";
import followRouter from "./follow";
import profileRouter from "./profile";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(workersRouter);
router.use(postsRouter);
router.use(notificationsRouter);
router.use(followRouter);
router.use(profileRouter);

export default router;
