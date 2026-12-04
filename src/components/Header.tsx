import { FileText, Library, Lock, MessageCircle, ShieldCheck } from 'lucide-react';
import type { AppTab } from '../App';
import { classNames } from '../lib/text';

interface HeaderProps {
  tab: AppTab;
  onTabChange: (tab: AppTab) => void;
}

const TABS: Array<{
  id: AppTab;
  label: string;
  shortLabel: string;
  icon: typeof MessageCircle;
}> = [
  {
    id: 'patron',
    label: 'Patron-Facing: Citation-Grounded LibAnswers + LibCal Router',
    shortLabel: 'Patron RAG + Router',
    icon: MessageCircle,
  },
  {
    id: 'internal',
    label: 'Internal Tool: Syllabus-to-LibGuide CMS Auto-Drafter',
    shortLabel: 'Syllabus Auto-Drafter',
    icon: FileText,
  },
];

export default function Header({ tab, onTabChange }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="h-0.5 w-full bg-gradient-to-r from-navy via-spring to-cyan-400" />
      <div className="mx-auto w-full max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-navy to-spring text-white shadow-lg shadow-spring/20 ring-1 ring-white/20">
              <Library className="h-5 w-5" />
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[9px] font-bold text-white ring-2 ring-white">
                ✓
              </span>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="text-sm font-bold tracking-tight text-navy sm:text-[15px]">
                  SpringAI PoC
                </span>
                <span className="text-slate-300">//</span>
                <h1 className="text-sm font-semibold tracking-tight text-slate-700">
                  Grounded AI for LibGuides, LibAnswers &amp; Internal Tools
                </h1>
              </div>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] font-medium text-slate-500">
                <span>Citation-locked RAG</span>
                <span className="text-slate-300">·</span>
                <span>BM25 + intent routing</span>
                <span className="text-slate-300">·</span>
                <span>Zero-hallucination guardrails</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
              <Lock className="h-3 w-3" />
              Local-only
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-sky-700">
              <ShieldCheck className="h-3 w-3" />
              Guardrails on
            </span>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="SpringAI Lab workspaces"
          className="mb-4 grid gap-1 rounded-xl border border-slate-200/70 bg-slate-100/80 p-1 sm:grid-cols-2"
        >
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTabChange(item.id)}
                className={classNames(
                  'group flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left transition-all duration-200',
                  active
                    ? 'bg-white text-navy shadow-sm ring-1 ring-slate-200'
                    : 'text-slate-500 hover:bg-white/60 hover:text-slate-800',
                )}
              >
                <span
                  className={classNames(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors',
                    active
                      ? 'bg-gradient-to-br from-navy to-spring text-white shadow-sm'
                      : 'bg-white text-slate-500 ring-1 ring-slate-200 group-hover:text-spring',
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                    {item.id === 'patron' ? 'Workspace 01 · Public services' : 'Workspace 02 · Internal ops'}
                  </span>
                  <span className="hidden text-xs font-semibold leading-5 sm:block lg:text-[13px]">
                    {item.label}
                  </span>
                  <span className="block text-xs font-semibold leading-5 sm:hidden">
                    {item.shortLabel}
                  </span>
                </span>
                {active && (
                  <span className="ml-auto hidden shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700 sm:inline-flex">
                    Live
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
