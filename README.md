# OpenChatKit

A modern, extensible web application for communicating with multiple AI providers (OpenAI, Google Gemini, Anthropic Claude, and OpenRouter) using custom API keys and encrypted credential storage.

## Features

- **Multi-Provider Architecture**: Plug in OpenAI, Google Gemini, Anthropic Claude, and OpenRouter.
- **Client-Side Key Encryption**: Keys stored in the database are encrypted at rest using AES-256-GCM.
- **Real-Time Streaming**: Low-latency token streaming with pause/stop generation and regenerate controls.
- **Conversation Management**: Search, archive, rename, and export chats to Markdown and JSON.
- **Guest & Account Modes**: Use locally via browser storage or sign up to synchronize conversations across devices.
- **Syntax Highlighting**: Code block formatting with language detection and one-click copy.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS, Lucide Icons
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **Testing**: Vitest

## Getting Started

### 1. Prerequisites

- Node.js 18+
- PostgreSQL database (local or cloud like Neon/Supabase)

### 2. Installation

```bash
git clone https://github.com/sakendarali/OpenChatKit.git
cd OpenChatKit
npm install
```

## 📂 Project Directory Structure

```text
OpenChatKit/
├── .github/
│   └── workflows/
│       └── ci.yml                 # CI workflow configuration
├── app/
│   ├── api/
│   │   ├── auth/                  # NextAuth & user registration routes
│   │   ├── chat/route.ts          # Streaming chat API endpoint
│   │   ├── conversations/         # Conversation CRUD & sync routes
│   │   ├── providers/             # Provider config, listing & test routes
│   │   └── settings/route.ts      # User settings API endpoint
│   ├── chat/page.tsx              # Main chat workspace page
│   ├── login/page.tsx             # Sign-in page
│   ├── register/page.tsx          # Sign-up page
│   ├── globals.css                # Global styles
│   ├── icon.svg                   # App icon
│   ├── layout.tsx                 # Root layout
│   └── page.tsx                   # Landing / entry page
├── components/
│   ├── chat/                      # Chat view, input, messages, markdown, code blocks & model selector
│   ├── settings/                  # Settings modal (API keys & preferences)
│   ├── sidebar/                   # Conversation sidebar
│   └── ui/                        # Reusable UI primitives (button, input, textarea)
├── lib/
│   ├── ai/
│   │   ├── providers/             # OpenAI, Gemini, Anthropic, OpenRouter adapters
│   │   ├── keys.ts                # API key helpers
│   │   ├── registry.ts            # Provider & model registry
│   │   └── streaming.ts           # Streaming response utilities
│   ├── auth/                      # NextAuth options, session & demo helpers
│   ├── database/prisma.ts         # Prisma client instance
│   ├── security/                  # AES-256-GCM encryption & rate limiting
│   ├── storage/local-chat.ts      # Local browser storage for guest mode
│   ├── validation/schemas.ts      # Zod validation schemas
│   ├── export.ts                  # Markdown & JSON chat export
│   ├── templates.ts               # Prompt templates
│   └── utils.ts                   # Shared utility functions
├── prisma/
│   └── schema.prisma              # Database schema
├── tests/                         # Vitest unit tests (encryption, export, providers, rate limit, validation)
├── types/                         # TypeScript & NextAuth type definitions
├── .env.example                   # Environment variable template
├── package.json                   # Dependencies and npm scripts
├── tailwind.config.ts             # Tailwind CSS configuration
├── tsconfig.json                  # TypeScript configuration
└── vercel.json                    # Vercel deployment configuration
```

## License

This project is licensed under the MIT License.
