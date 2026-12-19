'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CodeBlock } from './code-block';

interface MarkdownProps {
  content: string;
}

export const MarkdownRenderer: React.FC<MarkdownProps> = ({ content }) => {
  return (
    <div className="prose prose-invert max-w-none text-zinc-100 leading-7 text-[15px] break-words">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const isInline = !match && !String(children).includes('\n');

            if (isInline) {
              return (
                <code
                  className="rounded-md bg-zinc-800/80 px-1.5 py-0.5 font-mono text-[13px] text-pink-300 font-normal"
                  {...props}
                >
                  {children}
                </code>
              );
            }

            return (
              <CodeBlock
                language={match ? match[1] : ''}
                value={String(children).replace(/\n$/, '')}
              />
            );
          },
          p({ children }) {
            return <p className="mb-4 last:mb-0">{children}</p>;
          },
          ul({ children }) {
            return <ul className="mb-4 list-disc pl-6 space-y-1">{children}</ul>;
          },
          ol({ children }) {
            return <ol className="mb-4 list-decimal pl-6 space-y-1">{children}</ol>;
          },
          li({ children }) {
            return <li className="leading-relaxed">{children}</li>;
          },
          h1({ children }) {
            return <h1 className="text-xl font-bold mt-6 mb-3 text-zinc-100">{children}</h1>;
          },
          h2({ children }) {
            return <h2 className="text-lg font-semibold mt-5 mb-2.5 text-zinc-100">{children}</h2>;
          },
          h3({ children }) {
            return <h3 className="text-base font-semibold mt-4 mb-2 text-zinc-200">{children}</h3>;
          },
          blockquote({ children }) {
            return (
              <blockquote className="border-l-4 border-blue-500/60 pl-4 py-1 italic text-zinc-300 my-4 bg-blue-500/5 rounded-r">
                {children}
              </blockquote>
            );
          },
          table({ children }) {
            return (
              <div className="my-4 overflow-x-auto rounded-lg border border-zinc-700/60">
                <table className="w-full text-left text-sm text-zinc-200">{children}</table>
              </div>
            );
          },
          th({ children }) {
            return (
              <th className="border-b border-zinc-700 bg-zinc-800/80 px-4 py-2 font-semibold">
                {children}
              </th>
            );
          },
          td({ children }) {
            return <td className="border-b border-zinc-800/60 px-4 py-2">{children}</td>;
          },
          a({ href, children }) {
            return (
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="text-blue-400 hover:underline font-medium"
              >
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};
