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

## License

This project is licensed under the MIT License.
