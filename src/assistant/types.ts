import type { AuthUser } from '@/auth/types';
import type { CvAnalysis } from '@/services/cvAnalysis';

export type AssistantRole = 'system' | 'user' | 'assistant';

export type AssistantMessage = {
  id: string;
  role: AssistantRole;
  content: string;
  createdAt: string;
  source: 'fallback' | 'live';
};

export type Conversation = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: AssistantMessage[];
  contextScope?: string | null;
};

export type AssistantContext = {
  user: AuthUser;
  latestAnalysis: CvAnalysis | null;
  tasks: { skill: string; status: string; priority: string; activity: string }[];
  contextScope: string | null;
};

export type AssistantAnswer = {
  content: string;
  grounded: boolean;
};
