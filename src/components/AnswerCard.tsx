import { BookOpen, CheckCircle2, Quote, ShieldCheck } from 'lucide-react';
import type { AnalyzeResult } from '../types';
import { classNames, formatPercent } from '../lib/text';

interface AnswerCardProps {
  result: AnalyzeResult;
  onCitationClick: (guideId: string, sentenceIds: string[]) => void;
}

export default function AnswerCard({ result, onCitationClick }: AnswerCardProps) {
  if (result.guardrail || !result.answerBlocks.length) return null;

  const highConfidence = result.confidence >= 60;

  return (
    <section className="overflow-hidden rounded-2xl border border-emerald-200/80 bg-white shadow-card">
      <div className="border-b border-emerald-100 bg-gradient-to-r from-emerald-50/90 via-teal-50/60 to-white px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-sm">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold text-emerald-900">Grounded answer</h2>
                <span className="rounded-full border border-emerald-200 bg-white/80 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-emerald-700">
                  Citation-locked
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-emerald-800/70">
                Assembled from {result.answerBlocks.length} approved passage
                {result.answerBlocks.length === 1 ? '' : 's'} · zero free-form generation
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={classNames(
                'rounded-full border px-2.5 py-1 text-[11px] font-bold',
                highConfidence
                  ? 'border-emerald-200 bg-white text-emerald-700'
                  : 'border-amber-200 bg-amber-50 text-amber-700',
              )}
            >
              {formatPercent(result.confidence)} grounded
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-3 px-4 py-4 sm:px-5">
        <ul className="space-y-2.5">
          {result.answerBlocks.map((block, index) => (
            <li
              key={`${block.guideId}-${index}`}
              className="animate-fade-up rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
              style={{ animationDelay: `${index * 55}ms` }}
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div className="min-w-0">
                  <p className="text-[13.5px] leading-6 text-slate-700">
                    {block.text}{' '}
                    <button
                      type="button"
                      onClick={() => onCitationClick(block.guideId, block.sentenceIds)}
                      className="mx-0.5 inline-flex translate-y-[-1px] items-center gap-1 rounded-md border border-sky-200 bg-white px-1.5 py-0.5 align-middle text-[10.5px] font-bold text-spring shadow-sm transition hover:border-spring/50 hover:bg-sky-50"
                      title={`Highlight the ${block.sentenceIds.length} source sentence(s) in the sidebar`}
                    >
                      <BookOpen className="h-3 w-3" />[Guide #{block.guideId}]
                    </button>
                  </p>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-slate-400">
                    <span className="font-semibold text-slate-500">{block.guideTitle}</span>
                    <span className="h-1 w-1 rounded-full bg-slate-300" />
                    <span>
                      {block.sentenceIds.length} exact source sentence
                      {block.sentenceIds.length === 1 ? '' : 's'}
                    </span>
                    <span className="h-1 w-1 rounded-full bg-slate-300" />
                    <span className="font-mono tabular-nums">BM25 {block.score.toFixed(2)}</span>
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[11px] leading-4 text-slate-500">
          <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
          <p>
            Every claim maps to an approved LibGuides sentence. Click a citation chip to jump to and
            highlight the exact passage in the knowledge base. No external model call was made.
          </p>
        </div>
      </div>
    </section>
  );
}
