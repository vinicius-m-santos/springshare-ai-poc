import {
  BookOpen,
  CalendarDays,
  Gauge,
  ShieldAlert,
  ShieldCheck,
  Ticket,
  Timer,
  Route,
} from 'lucide-react';
import type { AnalyzeResult, EcosystemAction, Intent } from '../types';
import { classNames, formatPercent } from '../lib/text';

interface TelemetryPanelProps {
  result: AnalyzeResult;
}

const ACTION_ICONS: Record<EcosystemAction, typeof BookOpen> = {
  'LibGuides Citation': BookOpen,
  'LibCal Booking Widget': CalendarDays,
  'LibAnswers Ticket Handoff': Ticket,
};

const INTENT_LABELS: Record<Intent, string> = {
  access: 'Database access',
  booking: 'Room booking',
  citation: 'Citations / Zotero',
  'interlibrary-loan': 'Interlibrary loan',
  'special-collections': 'Special collections',
};

function confidenceClasses(confidence: number): {
  text: string;
  bar: string;
  chip: string;
  label: string;
} {
  if (confidence >= 60) {
    return {
      text: 'text-emerald-700',
      bar: 'bg-gradient-to-r from-emerald-500 to-teal-400',
      chip: 'border-emerald-200 bg-emerald-50 text-emerald-700',
      label: 'High grounding',
    };
  }
  if (confidence >= 25) {
    return {
      text: 'text-amber-700',
      bar: 'bg-gradient-to-r from-amber-500 to-orange-400',
      chip: 'border-amber-200 bg-amber-50 text-amber-700',
      label: 'Moderate grounding',
    };
  }
  return {
    text: 'text-rose-700',
    bar: 'bg-gradient-to-r from-rose-500 to-red-400',
    chip: 'border-rose-200 bg-rose-50 text-rose-700',
    label: 'Below guardrail',
  };
}

function MetricShell({
  icon: Icon,
  label,
  children,
  accent,
}: {
  icon: typeof Gauge;
  label: string;
  children: React.ReactNode;
  accent: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-card">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
          {label}
        </span>
        <span className={classNames('flex h-7 w-7 items-center justify-center rounded-lg', accent)}>
          <Icon className="h-3.5 w-3.5" />
        </span>
      </div>
      <div className="mt-2">{children}</div>
    </div>
  );
}

export default function TelemetryPanel({ result }: TelemetryPanelProps) {
  const confidence = confidenceClasses(result.confidence);
  const PrimaryIcon = ACTION_ICONS[result.primaryAction];

  return (
    <section aria-label="Live retrieval telemetry">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
          <Gauge className="h-3.5 w-3.5" />
          Live retrieval telemetry
        </h2>
        <span className="hidden max-w-[55%] truncate text-[10px] font-medium text-slate-400 sm:block">
          query · {result.query}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        <MetricShell
          icon={Timer}
          label="Retrieval latency"
          accent="bg-sky-50 text-sky-600 ring-1 ring-sky-100"
        >
          <p className="text-2xl font-bold tabular-nums tracking-tight text-navy">
            {result.latencyMs.toFixed(1)}
            <span className="ml-1 text-sm font-semibold text-slate-400">ms</span>
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            BM25 + intent classifier · client-side
          </p>
        </MetricShell>

        <MetricShell
          icon={result.guardrail ? ShieldAlert : ShieldCheck}
          label="Grounding confidence"
          accent={
            result.guardrail
              ? 'bg-rose-50 text-rose-600 ring-1 ring-rose-100'
              : 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100'
          }
        >
          <div className="flex items-end justify-between gap-2">
            <p className={classNames('text-2xl font-bold tabular-nums tracking-tight', confidence.text)}>
              {formatPercent(result.confidence)}
            </p>
            <span
              className={classNames(
                'rounded-full border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide',
                confidence.chip,
              )}
            >
              {confidence.label}
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className={classNames('h-full rounded-full transition-all duration-500', confidence.bar)}
              style={{ width: `${Math.max(0, Math.min(100, result.confidence))}%` }}
            />
          </div>
          <p className="mt-1 text-[10px] text-slate-400">Guardrail threshold · 25%</p>
        </MetricShell>

        <MetricShell
          icon={Route}
          label="Top chunk match scores"
          accent="bg-violet-50 text-violet-600 ring-1 ring-violet-100"
        >
          <div className="space-y-1.5">
            {result.topChunks.slice(0, 3).map((item) => (
              <div key={item.chunk.id}>
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[10.5px] font-medium text-slate-600">
                    <span className="font-bold text-navy">#{item.chunk.guideId}</span>{' '}
                    {item.chunk.title}
                  </span>
                  <span className="shrink-0 font-mono text-[10px] tabular-nums text-slate-400">
                    {item.score.toFixed(2)}
                  </span>
                </div>
                <div className="mt-0.5 h-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-spring"
                    style={{
                      width: `${item.score > 0 ? Math.max(4, item.relativeScore * 100) : 0}%`,
                    }}
                  />
                </div>
              </div>
            ))}
            {!result.topChunks.some((item) => item.score > 0) && (
              <p className="text-[10px] font-medium text-rose-500">
                No lexical overlap with approved chunks.
              </p>
            )}
          </div>
        </MetricShell>

        <MetricShell
          icon={PrimaryIcon}
          label="Detected ecosystem action"
          accent={
            result.guardrail
              ? 'bg-rose-50 text-rose-600 ring-1 ring-rose-100'
              : 'bg-spring/10 text-spring ring-1 ring-spring/20'
          }
        >
          <p className="text-[13px] font-bold leading-5 text-navy">{result.primaryAction}</p>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {result.actions.map((action) => (
              <span
                key={action}
                className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[9px] font-semibold text-slate-600"
              >
                {action}
              </span>
            ))}
          </div>
          <p className="mt-1.5 truncate text-[10px] text-slate-400">
            {result.intents.length
              ? result.intents.map((intent) => INTENT_LABELS[intent]).join(' + ')
              : 'No supported intent detected'}
          </p>
        </MetricShell>
      </div>
    </section>
  );
}
