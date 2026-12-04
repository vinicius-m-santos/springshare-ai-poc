import { FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Layers,
  Quote,
  Search,
  ShieldAlert,
  Sparkles,
  Timer,
} from 'lucide-react';
import { classNames } from '../lib/text';

interface Preset {
  id: string;
  label: string;
  title: string;
  question: string;
  icon: typeof Search;
  tone: 'sky' | 'emerald' | 'amber' | 'violet';
}

const PRESETS: Preset[] = [
  {
    id: 'multi-intent',
    label: 'Multi-intent · Access + Booking',
    title: 'Off-campus JSTOR + quiet room',
    question:
      'How do I access JSTOR from my apartment off-campus, and can I book a quiet room for tomorrow?',
    icon: Layers,
    tone: 'sky',
  },
  {
    id: 'grounded-ill',
    label: 'Strict grounding · ILL',
    title: 'ILL turnaround: PDF vs print',
    question: 'How long does Interlibrary Loan take for a journal PDF vs a physical book?',
    icon: Timer,
    tone: 'emerald',
  },
  {
    id: 'guardrail',
    label: 'Guardrail test · Hallucination',
    title: 'Parking ticket validation',
    question: 'Does the library validate parking tickets for the football stadium?',
    icon: ShieldAlert,
    tone: 'amber',
  },
  {
    id: 'citation-archives',
    label: 'Multi-intent · Citations + Archives',
    title: 'Rare book citation + Zotero',
    question:
      'I need to cite a rare book from Special Collections in APA 7th and set up Zotero — what are the rules?',
    icon: Quote,
    tone: 'violet',
  },
];

const TONE_STYLES: Record<Preset['tone'], { icon: string; hover: string; dot: string }> = {
  sky: {
    icon: 'bg-sky-50 text-sky-600 ring-sky-100',
    hover: 'hover:border-sky-300 hover:shadow-sky-100',
    dot: 'bg-sky-500',
  },
  emerald: {
    icon: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    hover: 'hover:border-emerald-300 hover:shadow-emerald-100',
    dot: 'bg-emerald-500',
  },
  amber: {
    icon: 'bg-amber-50 text-amber-600 ring-amber-100',
    hover: 'hover:border-amber-300 hover:shadow-amber-100',
    dot: 'bg-amber-500',
  },
  violet: {
    icon: 'bg-violet-50 text-violet-600 ring-violet-100',
    hover: 'hover:border-violet-300 hover:shadow-violet-100',
    dot: 'bg-violet-500',
  },
};

interface QueryPanelProps {
  question: string;
  error: string | null;
  onQuestionChange: (value: string) => void;
  onAsk: (value?: string) => void;
}

export default function QueryPanel({
  question,
  error,
  onQuestionChange,
  onAsk,
}: QueryPanelProps) {
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onAsk();
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-sky-700">
              <Sparkles className="h-3 w-3" />
              Citation-locked answer engine
            </span>
            <span className="hidden items-center gap-1 text-[10px] font-medium text-slate-400 sm:inline-flex">
              BM25 · intent router · extractive
            </span>
          </div>
          <h2 className="mt-2 text-lg font-bold tracking-tight text-navy">
            Patron query console
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Ask a student question or choose a benchmark prompt. Every answer is assembled only from
            approved guide sentences.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-500">
          <span className="h-1.5 w-1.5 animate-soft-pulse rounded-full bg-emerald-500" />
          Deterministic engine
        </span>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {PRESETS.map((preset) => {
          const Icon = preset.icon;
          const tone = TONE_STYLES[preset.tone];
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onAsk(preset.question)}
              className={classNames(
                'group rounded-xl border border-slate-200 bg-white p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card',
                tone.hover,
              )}
            >
              <div className="flex items-center gap-2">
                <span
                  className={classNames(
                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ring-1',
                    tone.icon,
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span className="flex min-w-0 items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-slate-400">
                  <span className={classNames('h-1.5 w-1.5 rounded-full', tone.dot)} />
                  <span className="truncate">{preset.label}</span>
                </span>
              </div>
              <p className="mt-1.5 text-[13px] font-semibold text-slate-800">{preset.title}</p>
              <p className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-slate-500">
                {preset.question}
              </p>
              <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold text-spring opacity-0 transition group-hover:opacity-100">
                Run benchmark <ArrowRight className="h-3 w-3" />
              </span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="mt-4">
        <label
          htmlFor="patron-question"
          className="mb-1.5 flex items-center justify-between text-[11px] font-bold uppercase tracking-wide text-slate-500"
        >
          <span>Live custom question</span>
          <span className="hidden font-medium normal-case tracking-normal text-slate-400 sm:inline">
            Enter to run · Shift + Enter for a new line
          </span>
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <textarea
              id="patron-question"
              value={question}
              onChange={(event) => onQuestionChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  onAsk();
                }
              }}
              rows={2}
              placeholder="e.g. Can I reserve a quiet study room tomorrow, and how many hours do I get?"
              className="subtle-scroll w-full resize-none rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-9 pr-3 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-spring/60 focus:bg-white focus:ring-2 focus:ring-spring/10"
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-[52px] shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-navy to-spring px-5 text-sm font-semibold text-white shadow-md shadow-spring/20 transition hover:brightness-110 active:scale-[0.99] sm:w-auto"
          >
            Run grounded query
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        {error && (
          <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-rose-600">
            <AlertTriangle className="h-3.5 w-3.5" />
            {error}
          </div>
        )}
      </form>
    </section>
  );
}
