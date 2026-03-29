# AnonMsg — Anonymous Messaging Platform

## Overview

Anonymous messaging web app + WhatsApp bot for students. Anyone can send anonymous messages via the web or WhatsApp. Built with Express + React + PostgreSQL.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS
- **WhatsApp**: Twilio (TwiML webhook)
- **Auth**: PIN-based (bcrypt hashed)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   └── web-app/            # React + Vite frontend
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/
├── WHATSAPP_SETUP.md       # Step-by-step Twilio setup guide
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Features

### Web App (/)
- Home: register username + PIN → get shareable links
- `/u/:username` — anonymous send page (no login to send)
- `/t/:token` — same send page via unique token
- `/inbox` — PIN-authenticated inbox to read messages

### API Routes (/api)
- `POST /api/users/register` — create a user
- `GET /api/users/:username` — get public profile
- `GET /api/users/token/:token` — get user by unique token
- `POST /api/messages/send` — send anonymous message
- `POST /api/messages/inbox` — authenticate + read messages
- `POST /api/whatsapp/webhook` — Twilio WhatsApp bot webhook

### WhatsApp Bot Commands
- `register <username>` — create anonymous inbox (WhatsApp number = identity)
- `send @username <message>` — send anonymous message
- `inbox` — read latest messages (resolves by linked WhatsApp number)
- `link` — get shareable links for your account

## Database Schema

### users
- `id`, `username` (unique), `pin_hash`, `unique_token` (unique), `whatsapp_number`, `message_count`, `created_at`

### messages
- `id`, `recipient_username`, `body`, `created_at`
- No sender info stored (anonymous)

## TypeScript & Composite Projects

- Always typecheck from root: `pnpm run typecheck`
- Run codegen after OpenAPI changes: `pnpm --filter @workspace/api-spec run codegen`

## Setup

See `WHATSAPP_SETUP.md` for Twilio WhatsApp sandbox setup instructions.
