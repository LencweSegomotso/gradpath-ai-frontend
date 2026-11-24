import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot, Check, Copy, MessageSquarePlus, RefreshCw, Send, Sparkles, Trash2, X, User as UserIcon,
} from 'lucide-react';
import { useCurrentUser } from '@/auth/AuthContext';
import { useWorkspace } from '@/workspace/WorkspaceContext';
import {
  createConversation, createMessage, loadConversations, requestAssistantAnswer, saveConversations, titleFromQuestion,
} from '@/assistant/assistantService';
import type { AssistantContext, Conversation } from '@/assistant/types';
import './assistant.css';

const SUGGESTED_QUESTIONS = [
  'What career paths are suitable for my qualifications?',
  'How can I become a professional software developer?',
  'What technical skills should I improve?',
  'How can I improve my CV?',
  'Help me prepare for a technical interview.',
  'What projects should I build for my portfolio?',
];

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' });
}

function MessageBubble({ role, content, createdAt, onCopied }: { role: string; content: string; createdAt: string; onCopied: (id: string) => void }) {
  const isUser = role === 'user';
  return (
    <div className={`msg-row ${isUser ? 'user' : 'assistant'}`}>
      <div className="msg-avatar">{isUser ? <UserIcon size={15} /> : <Bot size={15} />}</div>
      <div className="msg-bubble">
        <p className="msg-content">{content}</p>
        <div className="msg-meta">
          <span>{formatTime(createdAt)}</span>
          {!isUser && (
            <button className="msg-copy" onClick={() => { navigator.clipboard?.writeText(content); onCopied(content); }}>
              <Copy size={12} /> Copy
            </button>
          )}
          {isUser && <Check size={12} style={{ visibility: 'hidden' }} />}
        </div>
      </div>
    </div>
  );
}

export function AssistantWidget() {
  const user = useCurrentUser();
  const { state } = useWorkspace();
  const [open, setOpen] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>(() => loadConversations(user.id));
  const [activeId, setActiveId] = useState<string | null>(conversations[0]?.id ?? null);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const active = useMemo(() => conversations.find((conversation) => conversation.id === activeId) ?? null, [conversations, activeId]);

  useEffect(() => { saveConversations(user.id, conversations); }, [conversations, user.id]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [active?.messages.length, thinking, open]);

  useEffect(() => {
    const openHandler = () => setOpen(true);
    const askHandler = (event: Event) => {
      const detail = (event as CustomEvent<{ question: string; scope?: string | null }>).detail;
      setOpen(true);
      if (detail?.question) void ask(detail.question, detail.scope ?? null);
    };
    window.addEventListener('gradpath:assistant:open', openHandler);
    window.addEventListener('gradpath:assistant:ask', askHandler);
    return () => {
      window.removeEventListener('gradpath:assistant:open', openHandler);
      window.removeEventListener('gradpath:assistant:ask', askHandler);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const context: AssistantContext = useMemo(() => ({
    user,
    latestAnalysis: state.analyses[0] ?? null,
    tasks: state.tasks,
    contextScope: active?.contextScope ?? null,
  }), [user, state.analyses, state.tasks, active?.contextScope]);

  const ask = async (question: string, scope: string | null = null) => {
    const trimmed = question.trim();
    if (!trimmed || thinking) return;
    setError('');
    setInput('');
    let conversationId = activeId;
    let history = active;
    if (!history) {
      const conversation = createConversation(scope);
      history = conversation;
      conversationId = conversation.id;
      setConversations((current) => [conversation, ...current]);
      setActiveId(conversation.id);
    }
    const userMessage = createMessage('user', trimmed);
    setThinking(true);
    try {
      const answer = await requestAssistantAnswer(trimmed, context);
      const assistantMessage = createMessage('assistant', answer.content, answer.grounded ? 'live' : 'fallback');
      setConversations((current) => current.map((conversation) => conversation.id === conversationId
        ? { ...conversation, title: titleFromQuestion(trimmed), messages: [...conversation.messages, userMessage, assistantMessage], updatedAt: new Date().toISOString() }
        : conversation));
    } catch {
      setError('Something went wrong while getting an answer. Please try again.');
    } finally {
      setThinking(false);
    }
  };

  const startNew = () => {
    const conversation = createConversation();
    setConversations((current) => [conversation, ...current]);
    setActiveId(conversation.id);
    setError('');
  };

  const clearActive = () => {
    if (!active) return;
    const remaining = conversations.filter((conversation) => conversation.id !== active.id);
    setConversations(remaining);
    setActiveId(remaining[0]?.id ?? null);
  };

  const welcome = !active || active.messages.length === 0;

  return (
    <>
      <button
        type="button"
        className={`assistant-launcher ${open ? 'open' : ''}`}
        aria-label={open ? 'Close GradPath AI assistant' : 'Ask GradPath AI'}
        title="Ask GradPath AI"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X size={22} /> : <Bot size={24} />}
      </button>

      {open && (
        <div className="assistant-window" role="dialog" aria-label="GradPath AI Career Assistant">
          <header className="assistant-header">
            <div className="assistant-badge"><Bot size={18} /></div>
            <div className="assistant-header-text">
              <strong>GradPath AI Career Assistant</strong>
              <span className="assistant-status"><i aria-hidden="true" /> Knowledge-based assistant</span>
            </div>
            <div className="assistant-header-actions">
              <button type="button" className="header-icon" title="New conversation" aria-label="New conversation" onClick={startNew}><MessageSquarePlus size={16} /></button>
              {active && !welcome && (
                <button type="button" className="header-icon" title="Delete current conversation" aria-label="Delete current conversation" onClick={clearActive}><Trash2 size={16} /></button>
              )}
              <button type="button" className="header-icon" title="Close" aria-label="Close assistant" onClick={() => setOpen(false)}><X size={16} /></button>
            </div>
          </header>

          <div className="assistant-thread">
            {welcome ? (
              <div className="assistant-welcome">
                <div className="welcome-badge"><Bot size={26} /></div>
                <h2>Hello! How can I help you move forward?</h2>
                <p>Ask me about your career direction, technical skills, CV, learning roadmap or professional development.</p>
                <div className="suggested-grid">
                  {SUGGESTED_QUESTIONS.map((question) => (
                    <button key={question} className="suggested-question" onClick={() => void ask(question)}>{question}</button>
                  ))}
                </div>
                {active?.contextScope && <div className="notice info context-note"><Sparkles size={15} /><span>Answering with context from: {active.contextScope}</span></div>}
              </div>
            ) : (
              <div className="messages">
                {active!.messages.map((message) => (
                  <MessageBubble key={message.id} {...message} onCopied={(id) => { setCopiedId(id); window.setTimeout(() => setCopiedId(null), 1800); }} />
                ))}
                {thinking && <div className="msg-row assistant"><div className="msg-avatar"><Bot size={15} /></div><div className="msg-bubble typing"><span /><span /><span /></div></div>}
                {copiedId && <div className="copied-toast">Answer copied to clipboard</div>}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {error && <div className="error-message assistant-error">{error}</div>}

          <form className="assistant-composer" onSubmit={(event) => { event.preventDefault(); void ask(input); }}>
            <textarea
              value={input}
              rows={1}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  void ask(input);
                }
              }}
              placeholder="Ask about your career, skills, CV or learning plan…"
              aria-label="Message the GradPath AI Career Assistant"
              disabled={thinking}
            />
            <button type="submit" className="send-button" disabled={thinking || !input.trim()} aria-label="Send message">
              {thinking ? <RefreshCw size={17} className="spin" /> : <Send size={17} />}
            </button>
          </form>
        </div>
      )}
    </>
  );
}
