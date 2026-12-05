import { Router } from "express";
import { createRoom, getRoom } from "../controllers/roomController.js";

const router = Router();

router.post("/create", createRoom);
router.get("/:roomId", getRoom);

export default router;
