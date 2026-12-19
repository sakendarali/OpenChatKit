import { Conversation, ChatMessage, ProviderId } from '@/types';

const STORAGE_KEY_CONVERSATIONS = 'openchatkit_guest_conversations';
const STORAGE_KEY_SETTINGS = 'openchatkit_guest_settings';
const STORAGE_KEY_API_KEYS = 'openchatkit_guest_keys';

export function getGuestConversations(): Conversation[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CONVERSATIONS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveGuestConversation(conv: Conversation): void {
  if (typeof window === 'undefined') return;
  try {
    const list = getGuestConversations();
    const idx = list.findIndex((c) => c.id === conv.id);
    if (idx >= 0) {
      list[idx] = { ...conv, updatedAt: new Date().toISOString() };
    } else {
      list.unshift({ ...conv, updatedAt: new Date().toISOString() });
    }
    localStorage.setItem(STORAGE_KEY_CONVERSATIONS, JSON.stringify(list));
  } catch (err) {
    console.error('Failed to save to localStorage:', err);
  }
}

export function deleteGuestConversation(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    const list = getGuestConversations().filter((c) => c.id !== id);
    localStorage.setItem(STORAGE_KEY_CONVERSATIONS, JSON.stringify(list));
  } catch (err) {
    console.error('Failed to delete from localStorage:', err);
  }
}

export function clearGuestConversations(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY_CONVERSATIONS);
  } catch {}
}

export function getGuestApiKey(provider: ProviderId): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_API_KEYS);
    if (!raw) return null;
    const map = JSON.parse(raw);
    return map[provider] || null;
  } catch {
    return null;
  }
}

export function setGuestApiKey(provider: ProviderId, key: string): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_API_KEYS);
    const map = raw ? JSON.parse(raw) : {};
    if (key.trim()) {
      map[provider] = key.trim();
    } else {
      delete map[provider];
    }
    localStorage.setItem(STORAGE_KEY_API_KEYS, JSON.stringify(map));
  } catch {}
}

export function removeGuestApiKey(provider: ProviderId): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_API_KEYS);
    if (!raw) return;
    const map = JSON.parse(raw);
    delete map[provider];
    localStorage.setItem(STORAGE_KEY_API_KEYS, JSON.stringify(map));
  } catch {}
}
