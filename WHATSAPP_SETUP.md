# WhatsApp Bot Setup Guide (Twilio)

## Step 1: Create a Twilio Account
1. Go to https://www.twilio.com and sign up for a free account
2. Verify your phone number during signup

## Step 2: Enable WhatsApp Sandbox
1. In the Twilio Console, go to **Messaging → Try it out → Send a WhatsApp message**
2. You'll see a sandbox number (e.g., +1 415 523 8886) and a join code (e.g., `join <word>-<word>`)
3. From your WhatsApp, send that join message to the sandbox number to activate it

## Step 3: Set Your Auth Token Secret
1. In the Twilio Console, go to **Account → API keys & tokens** and copy your **Auth Token**
2. In your Replit project, go to **Secrets** and add:
   - Key: `TWILIO_AUTH_TOKEN`
   - Value: (paste your Twilio Auth Token)

## Step 4: Set the Webhook URL
1. In the Twilio Console, go to **Messaging → Senders → WhatsApp Sandbox Settings**
2. Under **"When a message comes in"**, paste your webhook URL:
   ```
   https://YOUR_APP_DOMAIN/api/whatsapp/webhook
   ```
   Replace `YOUR_APP_DOMAIN` with your Replit app's deployed domain (e.g., `anonmsg.replit.app`)
3. Make sure the method is set to **HTTP POST**
4. Click Save

## Step 5: Deploy Your App
1. Deploy/publish your Replit app to get a permanent `https://` URL
2. Update the webhook URL in Twilio with your deployed domain

## Bot Commands
Anyone who joins the Twilio sandbox can use these commands:

| Command | Description |
|---------|-------------|
| `help` | Show all available commands |
| `register <username>` | Create a new anonymous inbox |
| `register <username> <pin>` | Link your WhatsApp to an existing web account (requires web PIN to prove ownership) |
| `send @username <message>` | Send an anonymous message to someone |
| `inbox` | Read your latest messages (automatically knows who you are) |
| `link` | Get your shareable anonymous message links |
| `setpin <pin>` | Set a PIN so you can also access your inbox on the web |

### Examples
```
register john
send @john Great work today!
inbox
link
setpin 1234
```

## Security
- The bot uses your WhatsApp phone number as your identity — no password needed
- Incoming webhook requests from Twilio are verified using your `TWILIO_AUTH_TOKEN` to prevent spoofing
- All sent messages are stored anonymously — no sender information is recorded

## Production (Optional)
For production use beyond the sandbox, you'll need to apply for a WhatsApp Business API number through Twilio. The sandbox works great for testing and student use.
