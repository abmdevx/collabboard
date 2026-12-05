import { randomBytes } from "node:crypto";

export const generateRoomId = () => randomBytes(4).toString("hex");
