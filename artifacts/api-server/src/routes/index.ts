import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import messagesRouter from "./messages";
import whatsappRouter from "./whatsapp";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/users", usersRouter);
router.use("/messages", messagesRouter);
router.use("/whatsapp", whatsappRouter);

export default router;
