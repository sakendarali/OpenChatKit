import { ChatStreamChunk } from '@/types';

const encoder = new TextEncoder();

/**
 * Formats a payload as a Server-Sent Event (SSE) data chunk.
 */
export function formatSSEChunk(chunk: ChatStreamChunk): Uint8Array {
  return encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`);
}

/**
 * Returns standard SSE response headers.
 */
export function getSSEHeaders(): HeadersInit {
  return {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    'Connection': 'keep-alive',
    'X-Accel-Buffering': 'no',
  };
}

/**
 * Transforms an async generator yielding text deltas or chunks into a ReadableStream.
 */
export function createReadableSSEStream(
  generator: AsyncGenerator<ChatStreamChunk, void, unknown>
): ReadableStream<Uint8Array> {
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const chunk of generator) {
          controller.enqueue(formatSSEChunk(chunk));
        }
        controller.enqueue(formatSSEChunk({ done: true }));
        controller.close();
      } catch (err: unknown) {
        const error = err instanceof Error ? err.message : 'Unknown streaming error';
        controller.enqueue(formatSSEChunk({ error, done: true }));
        controller.close();
      }
    },
  });
}
