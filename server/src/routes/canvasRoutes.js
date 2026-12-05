import { Router } from "express";
import { saveCanvas, getCanvas } from "../controllers/canvasController.js";

const router = Router();

router.post("/save", saveCanvas);
router.get("/:roomId", getCanvas);

export default router;
