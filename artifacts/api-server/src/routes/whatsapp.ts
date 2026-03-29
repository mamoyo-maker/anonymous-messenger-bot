import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import twilio from "twilio";
import { db } from "@workspace/db";
import { usersTable, messagesTable } from "@workspace/db/schema";
import { eq, desc, sql } from "drizzle-orm";

const router: IRouter = Router();

function twimlResponse(message: string): string {
  const escaped = message
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
  return `<?xml version="1.0" encoding="UTF-8"?><Response><Message>${escaped}</Message></Response>`;
}

function getDomain(): string {
  return process.env.REPLIT_DOMAINS?.split(",")[0] ?? "yourapp.replit.app";
}

function validateTwilioSignature(req: Request, res: Response, next: NextFunction): void {
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  if (!authToken) {
    if (process.env.NODE_ENV === "production") {
      res.status(403).set("Content-Type", "text/xml").send(twimlResponse("Webhook not configured"));
      return;
    }
    next();
    return;
  }

  const signature = req.headers["x-twilio-signature"] as string | undefined;
  if (!signature) {
    res.status(403).set("Content-Type", "text/xml").send(twimlResponse("Unauthorized"));
    return;
  }

  const domain = process.env.REPLIT_DOMAINS?.split(",")[0];
  const proto = "https";
  const webhookUrl = domain
    ? `${proto}://${domain}/api/whatsapp/webhook`
    : `${req.protocol}://${req.hostname}/api/whatsapp/webhook`;

  const isValid = twilio.validateRequest(authToken, signature, webhookUrl, req.body as Record<string, string>);
  if (!isValid) {
    res.status(403).set("Content-Type", "text/xml").send(twimlResponse("Unauthorized"));
    return;
  }

  next();
}

router.post("/webhook", validateTwilioSignature, async (req, res) => {
  res.set("Content-Type", "text/xml");

  const from: string = (req.body.From ?? "").trim();
  const rawBody: string = (req.body.Body ?? "").trim();
  const text = rawBody.toLowerCase().trim();

  const help = `Welcome to AnonMsg! Commands:
• register <username> — Create a new anonymous inbox
• register <username> <pin> — Link your WhatsApp to an existing web account
• send @username <message> — Send an anonymous message
• inbox — Read your latest messages
• link — Get your shareable link
• setpin <pin> — Set a PIN to access your inbox on the web`;

  if (!from || !rawBody) {
    res.send(twimlResponse(help));
    return;
  }

  if (text === "help" || text === "hi" || text === "hello" || text === "start") {
    res.send(twimlResponse(help));
    return;
  }

  if (text.startsWith("register ")) {
    const parts = rawBody.trim().split(/\s+/);
    if (parts.length < 2) {
      res.send(twimlResponse("Usage: register <username>\nTo link an existing web account: register <username> <pin>\nExample: register john"));
      return;
    }
    const username = parts[1];
    const providedPin: string | undefined = parts[2];

    if (!/^[a-zA-Z0-9_]{2,30}$/.test(username)) {
      res.send(twimlResponse("Username must be 2-30 characters, letters/numbers/underscore only."));
      return;
    }

    const numberOwned = await db.select().from(usersTable).where(eq(usersTable.whatsappNumber, from)).limit(1);
    if (numberOwned.length > 0) {
      const domain = getDomain();
      if (numberOwned[0].username === username) {
        res.send(twimlResponse(
          `You already own @${username}!\n\nYour anonymous link:\nhttps://${domain}/u/${username}\n\nUse "inbox" to read your messages.`
        ));
      } else {
        res.send(twimlResponse(
          `Your number is already linked to @${numberOwned[0].username}. You can only have one account per WhatsApp number.\n\nUse "inbox" to read your messages.`
        ));
      }
      return;
    }

    const existing = await db.select().from(usersTable).where(eq(usersTable.username, username)).limit(1);

    if (existing.length > 0) {
      if (existing[0].whatsappNumber) {
        res.send(twimlResponse(`Username "${username}" is already taken. Try a different one.`));
        return;
      }
      if (!providedPin) {
        res.send(twimlResponse(
          `Username "@${username}" exists as a web account. To link your WhatsApp, reply:\nregister ${username} <your-web-pin>\n\nThis proves you own the account.`
        ));
        return;
      }
      const pinValid = await bcrypt.compare(providedPin, existing[0].pinHash);
      if (!pinValid) {
        res.send(twimlResponse(`Incorrect PIN for @${username}. Please check your PIN and try again.`));
        return;
      }
      await db.update(usersTable)
        .set({ whatsappNumber: from })
        .where(eq(usersTable.username, username));

      const domain = getDomain();
      res.send(twimlResponse(
        `✅ Linked your WhatsApp to @${username}!\n\nYour anonymous message link:\nhttps://${domain}/u/${username}\n\nUse "inbox" anytime to read your messages.`
      ));
      return;
    }

    const uniqueToken = randomBytes(16).toString("hex");
    const pinHash = randomBytes(32).toString("hex");

    await db.insert(usersTable).values({
      username,
      pinHash,
      uniqueToken,
      whatsappNumber: from,
    });

    const domain = getDomain();
    res.send(twimlResponse(
      `✅ Registered as @${username}!\n\nYour anonymous message link:\nhttps://${domain}/u/${username}\n\nShare this link so anyone can send you anonymous messages!\n\nUse "inbox" anytime to read your messages, or "setpin <pin>" to set a PIN for web access.`
    ));
    return;
  }

  if (text.startsWith("send ")) {
    const match = rawBody.match(/^send\s+@?(\S+)\s+(.+)$/i);
    if (!match) {
      res.send(twimlResponse("Usage: send @username <message>\nExample: send @john I like your vibe!"));
      return;
    }
    const recipientUsername = match[1];
    const messageBody = match[2];

    const [recipient] = await db.select().from(usersTable).where(eq(usersTable.username, recipientUsername)).limit(1);
    if (!recipient) {
      res.send(twimlResponse(`User @${recipientUsername} not found. Make sure the username is correct.`));
      return;
    }

    await db.insert(messagesTable).values({ recipientUsername, body: messageBody });
    await db.update(usersTable)
      .set({ messageCount: sql`${usersTable.messageCount} + 1` })
      .where(eq(usersTable.username, recipientUsername));

    res.send(twimlResponse(`✅ Anonymous message sent to @${recipientUsername}!`));
    return;
  }

  if (text === "inbox") {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.whatsappNumber, from)).limit(1);
    if (!user) {
      res.send(twimlResponse(
        `You don't have an account yet. Use "register <username>" to create your anonymous inbox first.\n\nExample: register john`
      ));
      return;
    }

    const messages = await db.select().from(messagesTable)
      .where(eq(messagesTable.recipientUsername, user.username))
      .orderBy(desc(messagesTable.createdAt))
      .limit(5);

    if (messages.length === 0) {
      const domain = getDomain();
      res.send(twimlResponse(`📭 No messages yet, @${user.username}!\n\nShare your link to get messages:\nhttps://${domain}/u/${user.username}`));
      return;
    }

    const preview = messages
      .map((m, i) => `${i + 1}. ${m.body}`)
      .join("\n\n");

    res.send(twimlResponse(`📬 Your latest messages, @${user.username}:\n\n${preview}\n\n(Showing last ${messages.length} of ${user.messageCount} total)`));
    return;
  }

  if (text === "link") {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.whatsappNumber, from)).limit(1);
    if (!user) {
      res.send(twimlResponse(`You don't have an account yet. Use "register <username>" to create one.`));
      return;
    }
    const domain = getDomain();
    res.send(twimlResponse(
      `🔗 Links for @${user.username}:\n\nUsername link:\nhttps://${domain}/u/${user.username}\n\nSecret token link:\nhttps://${domain}/t/${user.uniqueToken}`
    ));
    return;
  }

  if (text.startsWith("setpin ")) {
    const parts = rawBody.trim().split(/\s+/);
    if (parts.length < 2 || parts[1].length < 4) {
      res.send(twimlResponse("Usage: setpin <pin>\nPIN must be at least 4 characters.\nExample: setpin 1234"));
      return;
    }
    const newPin = parts[1];

    const [user] = await db.select().from(usersTable).where(eq(usersTable.whatsappNumber, from)).limit(1);
    if (!user) {
      res.send(twimlResponse(`You don't have an account yet. Use "register <username>" to create one first.`));
      return;
    }

    const newPinHash = await bcrypt.hash(newPin, 10);
    await db.update(usersTable)
      .set({ pinHash: newPinHash })
      .where(eq(usersTable.username, user.username));

    const domain = getDomain();
    res.send(twimlResponse(
      `✅ PIN set for @${user.username}!\n\nYou can now log into your web inbox at:\nhttps://${domain}/inbox\n\nUse your username "@${user.username}" and the PIN you just set.`
    ));
    return;
  }

  res.send(twimlResponse(`Sorry, I didn't understand that.\n\n${help}`));
});

export default router;
