import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'OpenChatKit — Extensible Open-Source AI Chat Platform',
  description:
    'Modern, privacy-first open-source AI chat platform supporting OpenAI, Google Gemini, Anthropic Claude, and OpenRouter with encrypted API key management.',
  keywords: [
    'AI Chat',
    'OpenChatKit',
    'OpenAI',
    'Claude',
    'Gemini',
    'OpenRouter',
    'Next.js',
    'TypeScript',
    'Tailwind CSS',
  ],
  authors: [{ name: 'OpenChatKit Contributors' }],
};

export const viewport: Viewport = {
  themeColor: '#09090b',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-zinc-950 font-sans text-zinc-100 antialiased selection:bg-blue-600/30 selection:text-blue-200">
        {children}
      </body>
    </html>
  );
}
