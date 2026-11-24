import type { AssistantContext, AssistantAnswer, Conversation, AssistantMessage } from '@/assistant/types';
import { generateFallbackAnswer, assistantSystemPrompt } from '@/assistant/knowledge';

const CONVERSATIONS_KEY = 'gradpath-assistant-conversations';

export function loadConversations(userId: string): Conversation[] {
  try {
    const raw = localStorage.getItem(`${CONVERSATIONS_KEY}:${userId}`);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as Conversation[]) : [];
  } catch {
    return [];
  }
}

export function saveConversations(userId: string, conversations: Conversation[]) {
  try {
    localStorage.setItem(`${CONVERSATIONS_KEY}:${userId}`, JSON.stringify(conversations.slice(0, 30)));
  } catch {
    // Storage unavailable — conversations stay in memory for this session.
  }
}

function titleFrom(question: string): string {
  const clean = question.trim().replace(/\s+/g, ' ');
  return clean.length > 48 ? `${clean.slice(0, 45)}…` : clean || 'New conversation';
}

function newMessage(role: AssistantMessage['role'], content: string, source: AssistantMessage['source'] = 'fallback'): AssistantMessage {
  return { id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, role, content, createdAt: new Date().toISOString(), source };
}

/**
 * Single entry point for generating an assistant answer.
 *
 * When a live AI backend is configured (VITE_ASSISTANT_API_URL pointing at a
 * server-side endpoint that holds the provider key), the question and student
 * context are sent there. Until that backend exists, or if it fails, the
 * curated knowledge-based fallback service answers instead — and its replies
 * are always labelled as knowledge-based, never as live AI output.
 */
export async function requestAssistantAnswer(question: string, context: AssistantContext): Promise<AssistantAnswer> {
  const apiUrl = import.meta.env.VITE_ASSISTANT_API_URL as string | undefined;
  if (apiUrl) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, systemPrompt: assistantSystemPrompt(context), context: { qualification: context.user.qualification, careerInterests: context.user.careerInterests } }),
      });
      if (response.ok) {
        const data: unknown = await response.json();
        const content = (data as { answer?: unknown }).answer;
        if (typeof content === 'string' && content.trim()) return { content, grounded: true };
      }
    } catch {
      // fall through to curated knowledge service
    }
  }
  await new Promise((resolve) => window.setTimeout(resolve, 450));
  return { content: generateFallbackAnswer(question, context), grounded: false };
}

export function createConversation(contextScope: string | null = null): Conversation {
  const now = new Date().toISOString();
  return { id: `con-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, title: 'New conversation', createdAt: now, updatedAt: now, messages: [], ...(contextScope ? {} : {}), ...(contextScope ? { contextScope } : {}) } as Conversation;
}

export { newMessage as createMessage, titleFrom as titleFromQuestion };
