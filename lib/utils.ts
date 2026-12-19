import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  const d = new Date(date);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  }).format(d);
}

export function groupConversationsByDate<T extends { updatedAt: string | Date }>(
  items: T[]
): Record<string, T[]> {
  const groups: Record<string, T[]> = {
    Today: [],
    Yesterday: [],
    'Previous 7 Days': [],
    'Previous 30 Days': [],
    Older: [],
  };

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterday = today - 86400000;
  const sevenDaysAgo = today - 7 * 86400000;
  const thirtyDaysAgo = today - 30 * 86400000;

  for (const item of items) {
    const time = new Date(item.updatedAt).getTime();
    if (time >= today) {
      groups.Today.push(item);
    } else if (time >= yesterday) {
      groups.Yesterday.push(item);
    } else if (time >= sevenDaysAgo) {
      groups['Previous 7 Days'].push(item);
    } else if (time >= thirtyDaysAgo) {
      groups['Previous 30 Days'].push(item);
    } else {
      groups.Older.push(item);
    }
  }

  // Filter out empty groups
  return Object.fromEntries(
    Object.entries(groups).filter(([_, list]) => list.length > 0)
  );
}

export function estimateTokenCount(text: string): number {
  if (!text) return 0;
  // Standard rule-of-thumb: ~4 chars per token
  return Math.ceil(text.length / 4);
}
