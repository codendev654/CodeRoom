import { Router } from "express";

import { executeCode } from "../controllers/execution.controller.js";
import { validateExecutionRequest } from "../validators/execution.validator.js";

const router = Router();

router.post( "/",validateExecutionRequest,executeCode);

export default router;
