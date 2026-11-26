import { Router } from "express";
import type { Router as ExpressRouter } from "express";

import { signupSchema } from "./auth.validation";
import { signupController } from "./auth.controller";
import validateRequest from "../../middleware/validate.middleware";

const router: ExpressRouter = Router();

router.post("/signup", validateRequest(signupSchema), signupController);

export default router;
