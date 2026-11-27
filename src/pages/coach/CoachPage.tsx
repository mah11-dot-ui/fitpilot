import { useCallback, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Bot, ChevronRight, Clock, Cpu, Dumbbell, Flame, History, Lightbulb,
  MessageCircle, Mic, Send, Sparkles, Target, Trash2, Volume2, VolumeX, Wifi,
  type LucideIcon,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useApp } from '@/store/AppContext';
import { SUGGESTED_QUESTIONS, fetchAIStatus, sendChatMessage } from '@/lib/ai';
import { calculateTargets, cn, formatNumber, goalLabels, levelLabels, uid } from '@/lib/utils';
import { canAccess, canSendCoachMessage, coachMessagesToday, PRO_COACH_MESSAGES_PER_DAY } from '@/lib/access';
import { EmptyState } from '@/components/common/EmptyState';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { UpgradeGate } from '@/components/subscription/UpgradeGate';
import { ModelSelector } from '@/components/common/ModelSelector';
import { speak, stopSpeaking, useSpeechRecognition } from '@/hooks/useSpeechRecognition';

const MARKDOWN_STYLES = [
  'text-sm leading-relaxed break-words',
  '[&>p]:mb-2 [&>p:last-child]:mb-0',
  '[&>ul]:mb-2 [&>ol]:mb-2 [&>ul]:list-disc [&>ol]:list-decimal',
  '[&>ul]:pl-5 [&>ol]:pl-5 [&>li]:mb-1',
  '[&>strong]:font-semibold [&>em]:italic [&>a]:underline',
  '[&>blockquote]:border-l-2 [&>blockquote]:border-l-lime-400/50 [&>blockquote]:pl-3 [&>blockquote]:text-gray-400',
  '[&>code]:rounded [&>code]:bg-black/20 [&>code]:px-1 [&>code]:py-0.5 [&>pre]:overflow-x-auto [&>pre]:rounded-lg [&>pre]:bg-black/20 [&>pre]:p-3',
].join(' ');

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function plainPreview(content: string) {
  return content.replace(/[*#>`_~\[\]]/g, '').replace(/\s+/g, ' ').trim();
}

function ContextRow({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-white/[.03] p-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-lime-400/10 text-lime-400">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-medium uppercase tracking-wide text-gray-500">{label}</p>
        <p className="mt-0.5 truncate text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}

export function CoachPage() {
  const { state, user, addMessage, clearChat, setVoiceResponses } = useApp();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);
  const [geminiConnected, setGeminiConnected] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const voice = useSpeechRecognition();

  useEffect(() => {
    let active = true;
    void fetchAIStatus().then((status) => { if (active) setGeminiConnected(status.gemini); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (voice.transcript) setInput(voice.transcript);
  }, [voice.transcript]);

  const hasCoach = canAccess(state, 'coach');
  const messageLimitReached = hasCoach && !canSendCoachMessage(state);
  const messagesToday = coachMessagesToday(state);
  const remaining = Math.max(PRO_COACH_MESSAGES_PER_DAY - messagesToday, 0);
  const isElite = canAccess(state, 'unlimitedCoach');
  const messages = state.chatMessages;
  const targets = calculateTargets(user ?? {});

  const dayIndex = (new Date().getDay() + 6) % 7;
  const todayDay = state.workoutPlan?.days[dayIndex];
  const todayWorkout = todayDay ? (todayDay.isRest ? 'Rest day' : todayDay.title) : 'No plan generated';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, loading]);

  const send = useCallback(async (text: string) => {
    const content = text.trim();
    if (!content || loading || !hasCoach || messageLimitReached) return;
    if (voice.listening) voice.stop();

    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    addMessage({ id: uid('msg'), role: 'user', content, timestamp: new Date().toISOString() });
    setInput('');
    setLoading(true);

    try {
      const reply = await sendChatMessage(content, user, state.workoutPlan, history, state.aiModel);
      addMessage({
        id: uid('msg'), role: 'assistant', content: reply.content,
        timestamp: new Date().toISOString(),
      });
      if (state.voiceResponses) speak(reply.content);
    } catch {
      addMessage({
        id: uid('msg'), role: 'assistant',
        content: 'Sorry — I had trouble responding just now. Please try again.',
        timestamp: new Date().toISOString(),
      });
      toast.error('Coach unavailable. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [loading, messages, addMessage, user, state.workoutPlan, state.aiModel, state.voiceResponses, hasCoach, messageLimitReached, voice]);

  if (!hasCoach) {
    return (
      <div className="mx-auto max-w-2xl py-10">
        <UpgradeGate
          feature="coach"
          description="Your AI coach is included with Pro. Get personalized answers about training, nutrition and recovery whenever you need them."
        />
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)_260px]">
      {/* Chat history (large screens) */}
      <aside className="hidden h-[calc(100vh-12rem)] min-h-[520px] flex-col overflow-hidden rounded-2xl border border-white/5 bg-base-200/80 lg:flex">
        <div className="flex items-center gap-2 border-b border-white/5 px-4 py-3">
          <History className="h-4 w-4 text-lime-400" />
          <h2 className="font-display text-sm font-bold">History</h2>
          <span className="ml-auto text-[10px] text-gray-500">{messages.length}</span>
        </div>
        <div className="flex-1 space-y-1 overflow-y-auto p-2">
          {messages.length ? (
            messages.slice().reverse().map((m) => (
              <button
                key={m.id}
                onClick={() => document.getElementById(`msg-${m.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                className="group flex w-full items-start gap-2 rounded-xl p-2.5 text-left transition hover:bg-white/5"
              >
                <span className={cn(
                  'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg',
                  m.role === 'user' ? 'bg-lime-400/10 text-lime-400' : 'bg-white/5 text-gray-400',
                )}>
                  {m.role === 'user' ? <MessageCircle className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-medium text-gray-200">
                    {plainPreview(m.content).slice(0, 60) || 'Message'}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1 text-[10px] text-gray-500">
                    <Clock className="h-2.5 w-2.5" /> {formatTime(m.timestamp)}
                  </span>
                </span>
                <ChevronRight className="mt-1 h-3.5 w-3.5 shrink-0 text-gray-600 transition group-hover:text-lime-400" />
              </button>
            ))
          ) : (
            <p className="px-2 py-8 text-center text-xs text-gray-500">No messages yet.</p>
          )}
        </div>
      </aside>

      {/* Main chat */}
      <section className="card-surface flex h-[calc(100vh-12rem)] min-h-[520px] flex-col overflow-hidden">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lime-400/15 text-lime-400">
              <Bot className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate font-display text-base font-bold sm:text-lg">FitPilot AI Coach</h1>
              <span className={cn(
                'mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold',
                geminiConnected ? 'bg-emerald-400/10 text-emerald-400' : 'bg-amber-400/10 text-amber-400',
              )}>
                {geminiConnected ? <Wifi className="h-3 w-3" /> : <Cpu className="h-3 w-3" />}
                {geminiConnected ? 'Gemini connected' : state.aiModel === 'local' ? 'Built-in coach' : 'Local fallback'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ModelSelector />
            <button
              onClick={() => { if (state.voiceResponses) stopSpeaking(); setVoiceResponses(!state.voiceResponses); }}
              className={cn('rounded-lg border p-2 transition', state.voiceResponses ? 'border-lime-400/40 bg-lime-400/10 text-lime-400' : 'border-white/10 text-gray-400 hover:text-white')}
              aria-label={state.voiceResponses ? 'Disable voice responses' : 'Enable voice responses'}
              title={state.voiceResponses ? 'Voice responses on' : 'Voice responses off'}
            >
              {state.voiceResponses ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
            <span className="hidden rounded-lg border border-white/10 px-2 py-1.5 text-[10px] text-gray-400 md:inline">
              {isElite ? 'Unlimited' : `${remaining}/${PRO_COACH_MESSAGES_PER_DAY} left`}
            </span>
            <button
            onClick={() => setClearOpen(true)}
            disabled={!messages.length}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs font-medium text-gray-400 transition hover:border-error/40 hover:text-error disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Clear conversation"
          >
            <Trash2 className="h-4 w-4" />
            <span className="hidden sm:inline">Clear conversation</span>
          </button>
          </div>
        </header>

        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6">
          {messages.length === 0 ? (
            <EmptyState
              icon={<MessageCircle className="h-7 w-7" />}
              title="Start a conversation"
              description="Ask about training, nutrition or recovery — or tap a suggested question below to begin."
            />
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                id={`msg-${m.id}`}
                className={cn('flex w-full gap-2.5', m.role === 'user' && 'justify-end')}
              >
                {m.role === 'assistant' && (
                  <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-lime-400/10 text-lime-400">
                    <Bot className="h-4 w-4" />
                  </div>
                )}
                <div className={cn('min-w-0 max-w-[85%] sm:max-w-[75%]', m.role === 'user' && 'flex flex-col items-end')}>
                  <div className={cn(
                    'min-w-0 rounded-2xl px-4 py-3 shadow-sm',
                    m.role === 'user'
                      ? 'rounded-br-md bg-lime-400 text-gray-900'
                      : 'rounded-bl-md border border-white/5 bg-base-200',
                  )}>
                    <div className={cn(MARKDOWN_STYLES, m.role === 'user' ? 'text-gray-900 [&>blockquote]:border-l-gray-700 [&>a]:text-gray-900' : 'text-gray-200')}>
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                    </div>
                  </div>
                  <p className={cn(
                    'mt-1 flex items-center gap-1 text-[10px] text-gray-500',
                    m.role === 'user' && 'justify-end',
                  )}>
                    <Clock className="h-3 w-3" /> {formatTime(m.timestamp)}
                  </p>
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex items-end gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-lime-400/10 text-lime-400">
                <Bot className="h-4 w-4" />
              </div>
              <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-white/5 bg-base-200 px-4 py-3.5">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-2 w-2 animate-bounce rounded-full bg-lime-400"
                    style={{ animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="border-t border-white/5 px-4 py-3 sm:px-5">
          {messageLimitReached && (
            <div className="mb-3">
              <UpgradeGate
                feature="unlimitedCoach"
                compact
                description="You've used today's Pro messages. Upgrade to Elite for unlimited conversations with your AI coach."
              />
            </div>
          )}
          {voice.error && <p className="mb-2 text-xs text-error">{voice.error}</p>}
          {voice.listening && <p className="mb-2 flex items-center gap-1.5 text-xs text-lime-400"><Mic className="h-3.5 w-3.5 animate-pulse" /> Listening... speak now</p>}
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500">
              <Lightbulb className="h-3.5 w-3.5 text-lime-400" /> Try asking
            </span>
            {SUGGESTED_QUESTIONS.map((question) => (
              <button
                key={question}
                onClick={() => void send(question)}
                disabled={loading || messageLimitReached}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-gray-300 transition hover:border-lime-400/40 hover:text-lime-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {question}
              </button>
            ))}
          </div>
          <div className="relative">
            <textarea
              aria-label="Message your coach"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void send(input);
                }
              }}
              rows={2}
              disabled={loading || messageLimitReached}
              placeholder={voice.supported ? 'Ask your coach anything… or tap the mic' : 'Ask your coach anything…'}
              className="input-dark min-h-[72px] resize-none pr-24 leading-relaxed disabled:cursor-not-allowed disabled:opacity-60"
            />
            {voice.supported && (
              <button
                onClick={voice.toggle}
                disabled={loading || messageLimitReached}
                className={cn('absolute bottom-2.5 right-14 flex h-9 w-9 items-center justify-center rounded-xl border transition disabled:opacity-40', voice.listening ? 'border-lime-400/50 bg-lime-400/15 text-lime-400' : 'border-white/10 text-gray-400 hover:text-white')}
                aria-label={voice.listening ? 'Stop voice input' : 'Start voice input'}
                title={voice.listening ? 'Stop listening' : 'Speak your question'}
              >
                <Mic className="h-4 w-4" />
              </button>
            )}
            <button
              onClick={() => void send(input)}
              disabled={!input.trim() || loading || messageLimitReached}
              className="absolute bottom-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-xl bg-lime-400 text-gray-900 transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 text-[10px] text-gray-600">
            Enter to send · Shift + Enter for a new line
            {!voice.supported && ' · Voice input not supported in this browser (try Chrome or Edge)'}
          </p>
        </div>
      </section>

      {/* Personalization context (large screens) */}
      <aside className="hidden xl:block">
        <div className="card-surface p-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-lime-400" />
            <h2 className="font-display text-sm font-bold">Your context</h2>
          </div>
          <p className="mt-1 text-xs text-gray-500">Details the coach uses to personalize answers.</p>
          <div className="mt-4 space-y-3">
            <ContextRow icon={Target} label="Goal" value={user ? goalLabels[user.primaryGoal] : '—'} />
            <ContextRow icon={Dumbbell} label="Level" value={user ? levelLabels[user.fitnessLevel] : '—'} />
            <ContextRow icon={Sparkles} label="Today's workout" value={todayWorkout} />
            <ContextRow icon={Flame} label="Calorie target" value={`${formatNumber(targets.calories)} kcal`} />
          </div>
        </div>
      </aside>

      <ConfirmDialog
        open={clearOpen}
        onClose={() => setClearOpen(false)}
        onConfirm={clearChat}
        title="Clear conversation?"
        message="This removes every message in your chat history. This action cannot be undone."
        confirmLabel="Clear chat"
      />
    </div>
  );
}
