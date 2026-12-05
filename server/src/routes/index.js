import { Router } from "express";
import roomRoutes from "./roomRoutes.js";
import canvasRoutes from "./canvasRoutes.js";

const router = Router();

router.get("/health", (req, res) => {
  res.status(200).json({ ok: true });
});
router.use("/room", roomRoutes);
router.use("/canvas", canvasRoutes);

export default router;
