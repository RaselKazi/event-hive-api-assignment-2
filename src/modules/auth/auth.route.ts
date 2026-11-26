import { Router } from "express";
import type { Router as ExpressRouter } from "express";

import { loginSchema, signupSchema } from "./auth.validation";
import { loginController, signupController } from "./auth.controller";
import validateRequest from "../../middleware/validate.middleware";

const router: ExpressRouter = Router();

router.post("/signup", validateRequest(signupSchema), signupController);
router.post("/login", validateRequest(loginSchema), loginController);

export default router;
