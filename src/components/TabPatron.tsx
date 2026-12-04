import { useMemo, useState } from 'react';
import { BookOpen, Route, ShieldCheck, Sparkles } from 'lucide-react';
import type { GuideChunk } from '../types';
import { INITIAL_GUIDES } from '../data/guides';
import { analyzeQuery } from '../lib/retrieval';
import { splitSentences } from '../lib/text';
import KnowledgeBase from './KnowledgeBase';
import QueryPanel from './QueryPanel';
import TelemetryPanel from './TelemetryPanel';
import AnswerCard from './AnswerCard';
import TicketCard from './TicketCard';
import LibCalCard from './LibCalCard';
import AddGuideModal from './AddGuideModal';

interface HighlightState {
  guideId: string;
  sentenceIds: string[];
}

export default function TabPatron() {
  const [guides, setGuides] = useState<GuideChunk[]>(INITIAL_GUIDES);
  const [question, setQuestion] = useState('');
  const [lastQuery, setLastQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<HighlightState | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const result = useMemo(
    () => (lastQuery ? analyzeQuery(lastQuery, guides) : null),
    [lastQuery, guides],
  );

  const nextGuideNumber = useMemo(() => {
    const numbers = guides
      .map((guide) => Number.parseInt(guide.guideId, 10))
      .filter((value) => Number.isFinite(value));
    return String(Math.max(600, ...numbers) + 1);
  }, [guides]);

  const handleAsk = (value?: string) => {
    const nextQuestion = (value ?? question).trim();
    if (!nextQuestion) {
      setError('Enter a patron question or choose one of the benchmark prompts.');
      return;
    }
    setQuestion(nextQuestion);
    setLastQuery(nextQuestion);
    setHighlight(null);
    setError(null);
  };

  const handleAddGuide = (input: {
    guideId: string;
    title: string;
    category: string;
    text: string;
  }) => {
    const usedGuideIds = new Set(guides.map((guide) => guide.guideId));
    let guideId = input.guideId;
    let suffix = 1;
    while (usedGuideIds.has(guideId)) {
      guideId = `${input.guideId}-${suffix}`;
      suffix += 1;
    }

    const chunkId = `custom-${guideId}-${Date.now()}`;
    const newGuide: GuideChunk = {
      id: chunkId,
      guideId,
      title: input.title,
      category: input.category,
      description: 'Custom approved passage added by the librarian.',
      text: input.text,
      sentences: splitSentences(input.text, chunkId),
      isCustom: true,
    };

    setGuides((current) => [...current, newGuide]);
    setHighlight(null);
  };

  const handleUpdateGuide = (
    id: string,
    updates: { title: string; category: string; text: string },
  ) => {
    setGuides((current) =>
      current.map((guide) =>
        guide.id === id
          ? {
              ...guide,
              title: updates.title,
              category: updates.category,
              text: updates.text,
              sentences: splitSentences(updates.text, guide.id),
            }
          : guide,
      ),
    );
    setHighlight(null);
  };

  const handleDeleteGuide = (guide: GuideChunk) => {
    setGuides((current) => current.filter((item) => item.id !== guide.id));
    setHighlight(null);
  };

  const handleReset = () => {
    setGuides(INITIAL_GUIDES);
    setHighlight(null);
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
      <KnowledgeBase
        guides={guides}
        highlight={highlight}
        onAddClick={() => setAddModalOpen(true)}
        onReset={handleReset}
        onUpdate={handleUpdateGuide}
        onDelete={handleDeleteGuide}
      />

      <div className="min-w-0 space-y-5">
        <QueryPanel
          question={question}
          error={error}
          onQuestionChange={(value) => {
            setQuestion(value);
            if (error) setError(null);
          }}
          onAsk={handleAsk}
        />

        {result ? (
          <div className="space-y-5">
            <TelemetryPanel result={result} />
            {result.guardrail ? (
              <TicketCard result={result} />
            ) : (
              <>
                <AnswerCard
                  result={result}
                  onCitationClick={(guideId, sentenceIds) =>
                    setHighlight({ guideId, sentenceIds })
                  }
                />
                {result.actions.includes('LibCal Booking Widget') && (
                  <LibCalCard key={result.query} />
                )}
              </>
            )}
          </div>
        ) : (
          <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
            <div className="grid-fade pointer-events-none absolute inset-0 opacity-70" />
            <div className="relative">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-navy to-spring text-white shadow-lg shadow-spring/20">
                <Sparkles className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-xl font-bold tracking-tight text-navy">
                Ready for citation-grounded retrieval
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500">
                Ask a question or run a benchmark prompt. The local BM25 engine ranks approved
                LibGuides chunks, classifies intent, and routes to the correct Springshare workflow.
                If the evidence is missing, generation is blocked.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white/90 p-3.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <h3 className="mt-2 text-xs font-bold text-slate-800">Retrieve + rank</h3>
                  <p className="mt-0.5 text-[11px] leading-4 text-slate-500">
                    BM25 scores guide chunks and ranks source sentences for extraction.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white/90 p-3.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <h3 className="mt-2 text-xs font-bold text-slate-800">Ground + cite</h3>
                  <p className="mt-0.5 text-[11px] leading-4 text-slate-500">
                    Answers are assembled only from retrieved sentences with inline citations.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white/90 p-3.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                    <Route className="h-4 w-4" />
                  </div>
                  <h3 className="mt-2 text-xs font-bold text-slate-800">Route or refuse</h3>
                  <p className="mt-0.5 text-[11px] leading-4 text-slate-500">
                    Booking intents open LibCal. Ungrounded queries escalate to LibAnswers.
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] font-medium text-slate-400">
                <span>Try: off-campus JSTOR + room booking</span>
                <span className="h-1 w-1 rounded-full bg-slate-300" />
                <span>ILL timing</span>
                <span className="h-1 w-1 rounded-full bg-slate-300" />
                <span>parking guardrail test</span>
                <span className="h-1 w-1 rounded-full bg-slate-300" />
                <span>rare-book citation + Zotero</span>
              </div>
            </div>
          </section>
        )}
      </div>

      <AddGuideModal
        open={addModalOpen}
        nextGuideNumber={nextGuideNumber}
        onClose={() => setAddModalOpen(false)}
        onSubmit={handleAddGuide}
      />
    </div>
  );
}
