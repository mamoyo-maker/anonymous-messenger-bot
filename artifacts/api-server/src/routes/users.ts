import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import {
  RegisterUserBody,
  GetUserProfileParams,
} from "@workspace/api-zod";


const router: IRouter = Router();

router.post("/register", async (req, res) => {
  const parsed = RegisterUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.message });
    return;
  }
  const { username, pin } = parsed.data;

  const existing = await db.select().from(usersTable).where(eq(usersTable.username, username)).limit(1);
  if (existing.length > 0) {
    res.status(409).json({ error: "Username already taken" });
    return;
  }

  const pinHash = await bcrypt.hash(pin, 10);
  const uniqueToken = randomBytes(16).toString("hex");

  const [user] = await db.insert(usersTable).values({
    username,
    pinHash,
    uniqueToken,
  }).returning();

  res.status(201).json({
    username: user.username,
    uniqueToken: user.uniqueToken,
    messageCount: user.messageCount,
  });
});

router.get("/:username", async (req, res) => {
  const parsed = GetUserProfileParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid username" });
    return;
  }
  const { username } = parsed.data;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.username, username)).limit(1);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.json({
    username: user.username,
    messageCount: user.messageCount,
  });
});

router.get("/token/:token", async (req, res) => {
  const token = req.params.token as string;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.uniqueToken, token)).limit(1);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json({
    username: user.username,
    messageCount: user.messageCount,
  });
});

export default router;
