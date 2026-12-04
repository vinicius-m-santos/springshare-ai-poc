import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Send,
  ShieldAlert,
  Ticket,
  UserRound,
} from 'lucide-react';
import type { AnalyzeResult } from '../types';
import { formatPercent } from '../lib/text';
import CopyButton from './CopyButton';

interface TicketCardProps {
  result: AnalyzeResult;
}

export default function TicketCard({ result }: TicketCardProps) {
  const [queued, setQueued] = useState(false);
  const ticket = result.ticket;

  const ticketJson = useMemo(() => {
    if (!ticket) return '';
    return JSON.stringify({ ...ticket, status: queued ? 'queued' : ticket.status }, null, 2);
  }, [ticket, queued]);

  if (!ticket) return null;

  return (
    <section className="animate-fade-up overflow-hidden rounded-2xl border border-rose-200 bg-white shadow-card">
      <div className="border-b border-rose-100 bg-gradient-to-r from-rose-50 via-amber-50/70 to-white px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white shadow-sm shadow-rose-200">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-[15px] font-bold leading-5 text-rose-900">
                Zero-Hallucination Guardrail Triggered: Topic not found in approved LibGuides.
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-5 text-rose-800/75">
                Generation was blocked because the retrieved context did not meet the 25% grounding
                threshold. No answer was invented. A structured LibAnswers escalation ticket was
                created instead.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white px-2.5 py-1 text-[11px] font-bold text-rose-700">
            <AlertTriangle className="h-3 w-3" />
            {formatPercent(result.confidence)} confidence
          </span>
        </div>
      </div>

      <div className="space-y-4 px-4 py-4 sm:px-5">
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5">
            <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">
              Guardrail threshold
            </p>
            <p className="mt-1 text-sm font-bold text-slate-800">25% minimum</p>
            <p className="text-[10px] text-slate-500">Blocked below threshold</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5">
            <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">
              Ticket routing
            </p>
            <p className="mt-1 text-sm font-bold text-slate-800">{ticket.queue}</p>
            <p className="text-[10px] text-slate-500">LibAnswers handoff JSON</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5">
            <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">
              Suggested reviewer
            </p>
            <p className="mt-1 truncate text-sm font-bold text-slate-800">
              {ticket.suggested_librarian}
            </p>
            <p className="text-[10px] text-slate-500">Manual review required</p>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950 shadow-inner">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-white/[0.04] px-3.5 py-2.5">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-300">
              <Ticket className="h-3.5 w-3.5 text-amber-400" />
              libanswers-escalation.json
              <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[9px] text-slate-400">
                {ticket.ticket_id}
              </span>
            </div>
            <CopyButton value={ticketJson} tone="dark" iconOnly label="Copy ticket JSON" />
          </div>
          <pre className="subtle-scroll max-h-[290px] overflow-auto px-3.5 py-3 text-[10.5px] leading-[1.6] text-slate-300">
            {ticketJson}
          </pre>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <UserRound className="h-3.5 w-3.5 text-slate-400" />
            Recommended action: {ticket.recommended_action}
          </p>
          <button
            type="button"
            onClick={() => setQueued(true)}
            disabled={queued}
            className={
              queued
                ? 'inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700'
                : 'inline-flex items-center justify-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-rose-700'
            }
          >
            {queued ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Ticket queued in LibAnswers sandbox
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                Queue LibAnswers escalation
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
