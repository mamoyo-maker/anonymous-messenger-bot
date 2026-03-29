import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable, messagesTable } from "@workspace/db/schema";
import { eq, desc, sql } from "drizzle-orm";
import { SendMessageBody, GetInboxBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/send", async (req, res) => {
  const parsed = SendMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.message });
    return;
  }
  const { recipientUsername, body } = parsed.data;

  const [recipient] = await db.select().from(usersTable).where(eq(usersTable.username, recipientUsername)).limit(1);
  if (!recipient) {
    res.status(404).json({ error: "Recipient not found" });
    return;
  }

  await db.insert(messagesTable).values({ recipientUsername, body });

  await db.update(usersTable)
    .set({ messageCount: sql`${usersTable.messageCount} + 1` })
    .where(eq(usersTable.username, recipientUsername));

  res.status(201).json({ success: true, message: "Message sent anonymously!" });
});

router.post("/inbox", async (req, res) => {
  const parsed = GetInboxBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.message });
    return;
  }
  const { username, pin } = parsed.data;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.username, username)).limit(1);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const valid = await bcrypt.compare(pin, user.pinHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid PIN" });
    return;
  }

  const messages = await db.select().from(messagesTable)
    .where(eq(messagesTable.recipientUsername, username))
    .orderBy(desc(messagesTable.createdAt));

  res.json({
    username: user.username,
    messages: messages.map((m) => ({
      id: m.id,
      body: m.body,
      createdAt: m.createdAt,
    })),
    total: messages.length,
  });
});

export default router;
