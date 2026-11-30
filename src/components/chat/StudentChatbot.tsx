import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bot,
  X,
  Send,
  Sparkles,
  Trash2,
  User,
  Loader2,
  HelpCircle,
} from 'lucide-react';
import {
  useI18n,
  useLayerActions,
  useLayerState,
  useViewport,
} from '../../context/DashboardContext';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

function isSafeUrl(url: string): boolean {
  try {
    const parsed = new URL(url, window.location.origin);
    return (
      parsed.protocol === 'http:' ||
      parsed.protocol === 'https:' ||
      parsed.protocol === 'mailto:'
    );
  } catch {
    return false;
  }
}

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const tokenRegex =
    /(`[^`\n]+`|\*\*\*[^*\n]+\*\*\*|\*\*[^*\n]+\*\*|__[^_\n]+__|\*[^*\n]+\*|\[[^\]\n]+\]\([^)\s]+\))/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          dir="ltr"
          className="px-1.5 py-0.5 mx-0.5 rounded bg-[var(--surface-2)] border border-[var(--border)] font-mono text-[0.88em] text-[var(--accent)]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith('***') && part.endsWith('***') && part.length > 6) {
      return (
        <strong key={idx} className="font-bold italic text-amber-300">
          {part.slice(3, -3)}
        </strong>
      );
    }

    if (
      ((part.startsWith('**') && part.endsWith('**')) ||
        (part.startsWith('__') && part.endsWith('__'))) &&
      part.length > 4
    ) {
      return (
        <strong key={idx} className="font-bold text-amber-300">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic opacity-95">
          {part.slice(1, -1)}
        </em>
      );
    }

    const linkMatch = part.match(/^\[([^\]\n]+)\]\(([^)\s]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      if (isSafeUrl(href)) {
        return (
          <a
            key={idx}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-[var(--accent)] hover:opacity-80"
          >
            {label}
          </a>
        );
      }
      return label;
    }

    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderMarkdownBlocks(text: string): React.ReactNode {
  const blocks: React.ReactNode[] = [];
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push(
        <pre
          key={`code-${i}`}
          dir="ltr"
          className="my-1.5 p-2 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] overflow-x-auto text-[12px] font-mono leading-relaxed text-[var(--text-strong)]"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // Blank line
    if (!trimmed) {
      i += 1;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(
        <hr key={`hr-${i}`} className="my-2 border-t border-[var(--border)]" />
      );
      i += 1;
      continue;
    }

    // Headings (# .. ####)
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = headingMatch[2];
      const sizeClass =
        level === 1
          ? 'text-[15px] font-extrabold'
          : level === 2
            ? 'text-[14px] font-bold'
            : 'text-[13px] font-bold';
      blocks.push(
        <div
          key={`h-${i}`}
          className={`${sizeClass} text-amber-300 mt-1.5 mb-1 leading-snug`}
        >
          {renderInlineMarkdown(content)}
        </div>
      );
      i += 1;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push(
        <blockquote
          key={`bq-${i}`}
          className="my-1.5 ps-2.5 border-s-2 border-amber-400/70 opacity-90"
        >
          {renderInlineMarkdown(quoteLines.join(' '))}
        </blockquote>
      );
      continue;
    }

    // Unordered list (- , * , • )
    if (/^([-*•])\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^([-*•])\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^([-*•])\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-1 space-y-1 ps-1">
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-1.5">
              <span className="text-amber-400 font-bold shrink-0">•</span>
              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                {renderInlineMarkdown(item)}
              </span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list (1. , 2. , ...)
    if (/^\d+[.)]\s+/.test(trimmed)) {
      const items: { num: string; body: string }[] = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) {
        const m = lines[i].trim().match(/^(\d+[.)])\s+(.+)$/);
        if (m) items.push({ num: m[1], body: m[2] });
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-1 space-y-1 ps-1">
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-1.5">
              <span className="text-amber-400 font-bold shrink-0">
                {item.num}
              </span>
              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                {renderInlineMarkdown(item.body)}
              </span>
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Normal paragraph lines
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !/^(#{1,4})\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('>') &&
      !/^([-*•])\s+/.test(lines[i].trim()) &&
      !/^\d+[.)]\s+/.test(lines[i].trim()) &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i]);
      i += 1;
    }

    blocks.push(
      <p key={`p-${i}`} className="my-0.5 [overflow-wrap:anywhere]">
        {paraLines.map((pLine, pIdx) => (
          <React.Fragment key={pIdx}>
            {renderInlineMarkdown(pLine)}
            {pIdx < paraLines.length - 1 && <br />}
          </React.Fragment>
        ))}
      </p>
    );
  }

  return blocks;
}

export const StudentChatbot: React.FC = React.memo(() => {
  const { language, t } = useI18n();
  const { activeLayer } = useLayerState();
  const { openChat, closeChat } = useLayerActions();
  const { isKeyboardOpen } = useViewport();
  const isFa = language === 'fa';

  const isOpen = activeLayer === 'chat';
  const [inputMessage, setInputMessage] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome_1',
      role: 'model',
      text: t('chatbotWelcome'),
      timestamp: new Date().toLocaleTimeString(isFa ? 'fa-IR' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    },
  ]);

  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback((smooth = true) => {
    const container = messagesContainerRef.current;
    if (container) {
      requestAnimationFrame(() => {
        if (smooth) {
          container.scrollTo({
            top: container.scrollHeight,
            behavior: 'smooth',
          });
        } else {
          container.scrollTop = container.scrollHeight;
        }
        messagesEndRef.current?.scrollIntoView({
          behavior: smooth ? 'smooth' : 'auto',
          block: 'end',
        });
      });
    }
  }, []);

  // Scroll to bottom when opening, adding messages, loading, or toggling keyboard
  useEffect(() => {
    if (isOpen) {
      scrollToBottom(messages.length > 1 && !isKeyboardOpen);
    }
  }, [isOpen, messages.length, isLoading, isKeyboardOpen, scrollToBottom]);

  // Autofocus only on desktop (>= 640px) with preventScroll
  useEffect(() => {
    if (
      isOpen &&
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 640px)').matches
    ) {
      const timer = setTimeout(() => {
        inputRef.current?.focus({ preventScroll: true });
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Suggested questions from i18n t(...)
  const SUGGESTED_QUESTIONS = [
    t('chatbotSuggestion1'),
    t('chatbotSuggestion2'),
    t('chatbotSuggestion3'),
    t('chatbotSuggestion4'),
  ].slice(0, 5);

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputMessage).trim();
    if (!query || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString(isFa ? 'fa-IR' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsLoading(true);
    scrollToBottom(true);

    try {
      const apiMessages = [
        ...messages.filter((m) => m.id !== 'welcome_1'),
        userMsg,
      ].map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          language,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const serverMsg =
          typeof data?.message === 'string' && data.message.trim()
            ? data.message
            : t('chatbotError');
        const errorMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'model',
          text: serverMsg,
          timestamp: new Date().toLocaleTimeString(isFa ? 'fa-IR' : 'en-US', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        };
        setMessages((prev) => [...prev, errorMsg]);
        scrollToBottom(true);
        return;
      }

      const replyText = data.reply || t('chatbotError');

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: replyText,
        timestamp: new Date().toLocaleTimeString(isFa ? 'fa-IR' : 'en-US', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      setMessages((prev) => [...prev, botMsg]);
      scrollToBottom(true);
    } catch (err) {
      console.error('Failed to communicate with Gemini chatbot:', err);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: t('chatbotError'),
        timestamp: new Date().toLocaleTimeString(isFa ? 'fa-IR' : 'en-US', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setMessages((prev) => [...prev, errorMsg]);
      scrollToBottom(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: Date.now().toString(),
        role: 'model',
        text: t('chatbotWelcome'),
        timestamp: new Date().toLocaleTimeString(isFa ? 'fa-IR' : 'en-US', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      },
    ]);
  };

  return (
    <>
      {/* FLOATING ACTION BUTTON (FAB) */}
      {activeLayer === 'none' && !isKeyboardOpen && (
        <div
          className={`fixed z-[var(--z-fab)] bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] sm:bottom-[calc(1.5rem+env(safe-area-inset-bottom,0px))] ${
            isFa ? 'left-3 sm:left-6' : 'right-3 sm:right-6'
          } will-change-transform [transform:translateZ(0)]`}
          dir={isFa ? 'rtl' : 'ltr'}
        >
          <motion.button
            onClick={openChat}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            className="relative w-[44px] h-[44px] sm:w-14 sm:h-14 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-slate-950 shadow-2xl shadow-amber-500/40 border-2 border-amber-300/40 flex items-center justify-center cursor-pointer transition-all group"
            aria-label={t('chatbotTitle')}
          >
            <span className="absolute -inset-0.5 sm:-inset-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 opacity-40 blur-md group-hover:opacity-75 transition-opacity" />
            <div className="relative z-10 flex items-center justify-center">
              <Bot className="w-[18px] h-[18px] sm:w-6 sm:h-6 text-slate-950" />
              <span className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full bg-emerald-400 border-2 border-[#101726] animate-pulse" />
            </div>
          </motion.button>
        </div>
      )}

      {/* FLOATING CHAT WINDOW + BACKDROP OVERLAY */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Fullscreen Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closeChat}
              className="fixed inset-0 z-[var(--z-chat)] bg-[var(--backdrop)] backdrop-blur-sm"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={t('chatbotTitle')}
              data-chatbot-window
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="fixed z-[var(--z-chat)] bg-[var(--chat-window-bg)] border border-[var(--chat-window-border)] rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col text-[var(--text)] font-['Vazirmatn',sans-serif]"
              dir={isFa ? 'rtl' : 'ltr'}
            >
              {/* Top Decorative Bar */}
              <div className="h-[3px] bg-[image:var(--chat-topbar-bg)] w-full shrink-0" />

              {/* الف) CHAT HEADER (flex: 0 0 auto) */}
              <div
                data-chatbot-header
                className="h-[52px] min-h-[52px] px-2.5 sm:px-3.5 bg-[var(--surface-chat-header)] border-b border-[var(--border)] flex items-center justify-between gap-2 flex-[0_0_auto]"
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <div className="w-8 h-8 rounded-xl bg-[var(--status-amber-bg)] border border-[var(--status-amber-border)] flex items-center justify-center text-[var(--status-amber-text)] shrink-0 shadow-inner">
                    <Sparkles className="w-4 h-4 animate-pulse" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-xs sm:text-sm font-bold text-[var(--text)] flex items-center gap-1.5 truncate leading-tight">
                      <span className="truncate">{t('chatbotTitle')}</span>
                      <span className="px-1.5 py-0.2 rounded bg-[var(--status-amber-bg)] text-[var(--status-amber-text)] text-[9px] font-mono border border-[var(--status-amber-border)] shrink-0">
                        Gemini
                      </span>
                    </h3>
                    <p
                      data-chatbot-subtitle
                      className="text-[10px] text-[var(--text-2)] truncate leading-tight mt-0.5"
                    >
                      {t('chatbotSubtitle')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={handleClearHistory}
                    className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[var(--text-muted)] hover:text-rose-400 hover:bg-white/5 transition-colors cursor-pointer"
                    aria-label={t('chatbotClearHistory')}
                    title={t('chatbotClearHistory')}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={closeChat}
                    aria-label="بستن"
                    className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-white/5 transition-colors cursor-pointer"
                    title={t('close')}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* ب) SUGGESTED QUESTIONS BAR (Directly below header, flex: 0 0 auto, 48px) */}
              {messages.length <= 3 && !isLoading && (
                <div
                  data-chatbot-suggestions
                  aria-label={t('chatbotQuickQuestions')}
                  className="bg-[var(--surface-chat-header)] border-b border-[var(--border)] flex-[0_0_auto] flex items-center"
                >
                  <div className="flex flex-nowrap items-center overflow-x-auto gap-2 no-scrollbar whitespace-nowrap overscroll-x-contain w-full">
                    <span className="inline-flex items-center text-amber-400 shrink-0">
                      <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                    </span>
                    {SUGGESTED_QUESTIONS.map((q, i) => (
                      <button
                        key={i}
                        type="button"
                        data-compact-chip
                        onClick={() => handleSendMessage(q)}
                        className="rounded-lg bg-[var(--chat-bot-bg)] hover:bg-[var(--surface-hover)] border border-[var(--border)] text-[13px] leading-none text-[var(--text-2)] hover:text-[var(--text)] transition-colors cursor-pointer shrink-0 inline-flex items-center whitespace-nowrap"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* ج) MESSAGES AREA (flex: 1 1 auto, min-height: 0, overflow-y: auto) */}
              <div
                ref={messagesContainerRef}
                data-chatbot-messages
                className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain p-2.5 sm:p-3 space-y-2.5 custom-scrollbar bg-[var(--chat-window-bg)]"
              >
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';

                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex items-start gap-2 min-w-0 ${
                        isUser ? 'flex-row-reverse' : 'flex-row'
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
                          isUser
                            ? 'bg-[var(--status-info-bg)] border-[var(--status-info-border)] text-[var(--accent)]'
                            : 'bg-[var(--chat-bot-bg)] border-[var(--chat-bot-border)] text-amber-400'
                        }`}
                      >
                        {isUser ? (
                          <User className="w-3.5 h-3.5" />
                        ) : (
                          <Bot className="w-3.5 h-3.5" />
                        )}
                      </div>

                      <div
                        data-chatbot-message-bubble
                        className={`max-w-[85%] min-w-0 rounded-xl p-2.5 text-[13px] leading-relaxed break-words [overflow-wrap:anywhere] ${
                          isUser
                            ? 'chat-user-bubble bg-[image:var(--chat-user-bg)] border border-[var(--chat-user-border)] text-[var(--chat-user-text)] rounded-tr-none'
                            : 'bg-[var(--chat-bot-bg)] border border-[var(--chat-bot-border)] text-[var(--chat-bot-text)] rounded-tl-none shadow-sm'
                        }`}
                      >
                        <div className="[overflow-wrap:anywhere]">
                          {isUser ? (
                            <span className="whitespace-pre-wrap">
                              {msg.text}
                            </span>
                          ) : (
                            renderMarkdownBlocks(msg.text)
                          )}
                        </div>

                        <div
                          className={`text-[10px] opacity-75 mt-1 flex items-center ${
                            isUser ? 'justify-start' : 'justify-end'
                          }`}
                        >
                          <span>{msg.timestamp}</span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}

                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-start gap-2"
                  >
                    <div className="w-7 h-7 rounded-lg bg-[var(--chat-bot-bg)] border border-[var(--chat-bot-border)] flex items-center justify-center text-amber-400 shrink-0">
                      <Bot className="w-3.5 h-3.5 animate-spin" />
                    </div>

                    <div className="bg-[var(--chat-bot-bg)] border border-[var(--chat-bot-border)] rounded-xl rounded-tl-none p-2 text-xs text-amber-300 flex items-center gap-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
                      <span>{t('chatbotThinking')}</span>
                    </div>
                  </motion.div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* د) INPUT BAR (flex: 0 0 auto, min-height: 52px, safe-area-inset-bottom) */}
              <form
                data-chatbot-form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="min-h-[52px] px-2.5 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom,0px))] bg-[var(--surface-chat-header)] border-t border-[var(--border)] flex items-center gap-2 flex-[0_0_auto]"
              >
                <textarea
                  ref={inputRef}
                  rows={1}
                  autoComplete="off"
                  enterKeyHint="send"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (
                      e.key === 'Enter' &&
                      !e.shiftKey &&
                      !e.nativeEvent.isComposing
                    ) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder={t('chatbotInputPlaceholder')}
                  disabled={isLoading}
                  onFocus={() => {
                    scrollToBottom(false);
                    setTimeout(() => scrollToBottom(false), 150);
                    setTimeout(() => scrollToBottom(false), 350);
                  }}
                  className="flex-1 bg-[var(--input-bg)] border border-[var(--input-border)] rounded-xl px-3 py-2 text-[16px] leading-[1.35] text-[var(--input-text)] placeholder-[var(--input-placeholder)] focus:outline-none focus:border-[var(--accent)] transition-colors min-w-0 resize-none"
                />

                <button
                  type="submit"
                  disabled={!inputMessage.trim() || isLoading}
                  aria-label={t('send')}
                  className={`w-10 h-10 min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center font-bold transition-all shrink-0 cursor-pointer ${
                    inputMessage.trim() && !isLoading
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:scale-105 active:scale-95 shadow-md shadow-amber-500/20'
                      : 'bg-slate-700/50 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
});
