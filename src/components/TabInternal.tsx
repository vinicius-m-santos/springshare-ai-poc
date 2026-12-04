import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Database,
  FileText,
  GraduationCap,
  ListChecks,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { SYLLABUS_SAMPLES } from '../data/syllabi';
import { parseSyllabus } from '../lib/syllabus';
import type { LibGuideDraft } from '../types';
import { classNames } from '../lib/text';
import LibGuidePreview from './LibGuidePreview';
import ImportPayloadCard from './ImportPayloadCard';

const PARSER_CAPABILITIES = [
  { icon: ListChecks, label: 'Course topics & weekly modules' },
  { icon: ClipboardList, label: 'Research assignments & source counts' },
  { icon: BookOpen, label: 'Citation style & guide link' },
  { icon: Database, label: 'Discipline-aware database mapping' },
  { icon: UserRound, label: 'Liaison librarian assignment' },
];

export default function TabInternal() {
  const [selectedSourceId, setSelectedSourceId] = useState(SYLLABUS_SAMPLES[0].id);
  const [text, setText] = useState(SYLLABUS_SAMPLES[0].text);
  const [customText, setCustomText] = useState('');
  const [draft, setDraft] = useState<LibGuideDraft | null>(null);
  const [generatedSnapshot, setGeneratedSnapshot] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectedSample = SYLLABUS_SAMPLES.find((sample) => sample.id === selectedSourceId);
  const isCustom = selectedSourceId === 'custom';
  const stale = Boolean(draft && generatedSnapshot !== null && generatedSnapshot !== text.trim());

  const charCount = text.trim().length;
  const lineCount = useMemo(
    () => text.split(/\r?\n/).filter((line) => line.trim()).length,
    [text],
  );

  const selectSample = (sampleId: string) => {
    const sample = SYLLABUS_SAMPLES.find((item) => item.id === sampleId);
    if (!sample) return;
    setSelectedSourceId(sample.id);
    setText(sample.text);
    setError(null);
    setDraft(null);
    setGeneratedSnapshot(null);
  };

  const selectCustom = () => {
    setSelectedSourceId('custom');
    setText(customText);
    setError(null);
    setDraft(null);
    setGeneratedSnapshot(null);
  };

  const handleTextChange = (value: string) => {
    setText(value);
    if (isCustom) setCustomText(value);
    if (error) setError(null);
  };

  const handleGenerate = () => {
    const trimmed = text.trim();
    if (trimmed.length < 40) {
      setError('Paste a syllabus with a course title, topics, and at least one assignment.');
      return;
    }
    setDraft(parseSyllabus(trimmed));
    setGeneratedSnapshot(trimmed);
    setError(null);
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[400px_minmax(0,1fr)]">
      <div className="space-y-4">
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-navy to-spring text-white shadow-lg shadow-spring/20">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-navy">Syllabus-to-LibGuide drafter</h2>
              <p className="mt-0.5 text-xs leading-5 text-slate-500">
                Pick a course sample or paste your own syllabus. The parser extracts structure, then
                drafts an import-ready LibGuide page.
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
              Sample syllabi
            </p>
            {SYLLABUS_SAMPLES.map((sample) => {
              const active = selectedSourceId === sample.id;
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => selectSample(sample.id)}
                  className={classNames(
                    'group flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition',
                    active
                      ? 'border-spring/40 bg-sky-50/60 ring-1 ring-spring/20'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60',
                  )}
                >
                  <span
                    className={classNames(
                      'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold',
                      active
                        ? 'bg-gradient-to-br from-navy to-spring text-white'
                        : 'bg-slate-100 text-slate-500',
                    )}
                  >
                    {sample.courseCode.split(' ')[0]}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-[11.5px] font-bold text-slate-800">
                        {sample.courseCode}
                      </span>
                      {active ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-spring" />
                      ) : (
                        <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-slate-200" />
                      )}
                    </span>
                    <span className="mt-0.5 block truncate text-[10.5px] font-medium text-slate-500">
                      {sample.courseTitle}
                    </span>
                    <span className="mt-1 flex flex-wrap gap-1">
                      <span className="rounded border border-slate-200 bg-slate-50 px-1 py-0.5 text-[8.5px] font-semibold text-slate-500">
                        {sample.term}
                      </span>
                      <span className="rounded border border-slate-200 bg-slate-50 px-1 py-0.5 text-[8.5px] font-semibold text-slate-500">
                        {sample.disciplineHint}
                      </span>
                    </span>
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={selectCustom}
              className={classNames(
                'flex w-full items-center gap-2.5 rounded-xl border border-dashed p-2.5 text-left transition',
                isCustom
                  ? 'border-spring/50 bg-sky-50/60 text-spring ring-1 ring-spring/20'
                  : 'border-slate-300 bg-slate-50/40 text-slate-500 hover:border-spring/40 hover:text-spring',
              )}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-current ring-1 ring-current/10">
                <FileText className="h-3.5 w-3.5" />
              </span>
              <span>
                <span className="block text-[11.5px] font-bold">Paste custom syllabus</span>
                <span className="block text-[10px] font-medium opacity-70">
                  Use any course text — parsed locally
                </span>
              </span>
            </button>
          </div>

          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="syllabus-text"
                className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400"
              >
                Syllabus text
              </label>
              <span className="text-[9.5px] font-medium text-slate-400">
                {lineCount} lines · {charCount.toLocaleString()} chars
              </span>
            </div>
            <textarea
              id="syllabus-text"
              value={text}
              onChange={(event) => handleTextChange(event.target.value)}
              rows={13}
              placeholder={
                isCustom
                  ? 'Paste a syllabus here. Include the course code, term, course description, weekly topics, research assignments, citation style, and liaison librarian if available.'
                  : undefined
              }
              className="subtle-scroll w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2.5 font-mono text-[11px] leading-5 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-spring/60 focus:bg-white focus:ring-2 focus:ring-spring/10"
            />
            <div className="mt-1 flex items-center justify-between gap-2 text-[9.5px] text-slate-400">
              <span>
                {selectedSample
                  ? `Loaded sample: ${selectedSample.courseCode}`
                  : 'Custom syllabus mode'}
              </span>
              <span>Deterministic pre-LLM schema extraction</span>
            </div>
          </div>

          {error && (
            <div className="mt-3 flex items-start gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-2 text-[11px] font-medium text-rose-700">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleGenerate}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-navy to-spring px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-spring/20 transition hover:brightness-110 active:scale-[0.99]"
          >
            <Sparkles className="h-4 w-4" />
            Generate Structured LibGuide Draft
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="mt-2 text-center text-[10px] text-slate-400">
            Extracts syllabus structure deterministically into CMS-ready JSON/XML before optional LLM enrichment.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-spring" />
            <h3 className="text-xs font-bold text-slate-800">What the parser detects</h3>
          </div>
          <ul className="mt-2.5 space-y-1.5">
            {PARSER_CAPABILITIES.map((capability) => {
              const Icon = capability.icon;
              return (
                <li key={capability.label} className="flex items-center gap-2 text-[10.5px] text-slate-500">
                  <span className="flex h-5 w-5 items-center justify-center rounded-md bg-slate-100 text-slate-500">
                    <Icon className="h-3 w-3" />
                  </span>
                  {capability.label}
                </li>
              );
            })}
          </ul>
          <div className="mt-3 flex items-start gap-1.5 rounded-lg border border-emerald-100 bg-emerald-50/60 px-2.5 py-2 text-[10px] leading-4 text-emerald-800">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Drafts are marked for librarian review before publishing to LibGuides CMS.
          </div>
        </section>
      </div>

      <div className="min-w-0 space-y-4">
        {stale && draft && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[11px] font-medium text-amber-800">
            <span className="flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5" />
              Syllabus text changed. Regenerate to refresh the draft and payload.
            </span>
            <button
              type="button"
              onClick={handleGenerate}
              className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-white px-2 py-1 text-[10px] font-bold text-amber-700 transition hover:bg-amber-100"
            >
              <RefreshCw className="h-3 w-3" />
              Regenerate
            </button>
          </div>
        )}

        {draft ? (
          <>
            <LibGuidePreview draft={draft} />
            <ImportPayloadCard draft={draft} />
          </>
        ) : (
          <section className="relative flex min-h-[520px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-card">
            <div className="grid-fade pointer-events-none absolute inset-0 opacity-70" />
            <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-navy to-spring text-white shadow-xl shadow-spring/20">
              <Sparkles className="h-7 w-7" />
            </div>
            <h2 className="relative mt-4 text-xl font-bold tracking-tight text-navy">
              Turn a syllabus into a publish-ready LibGuide
            </h2>
            <p className="relative mt-1.5 max-w-md text-sm leading-6 text-slate-500">
              Select a course sample or paste custom syllabus text, then generate a structured draft
              with databases, Boolean strings, citation guidance, and the liaison librarian.
            </p>

            <div className="relative mt-6 grid w-full max-w-2xl gap-3 sm:grid-cols-2">
              {[
                {
                  icon: Database,
                  title: 'Subject databases',
                  copy: 'Discipline-aware recommendations with descriptions.',
                  tone: 'bg-sky-50 text-sky-600',
                },
                {
                  icon: Search,
                  title: 'Boolean strings',
                  copy: 'Copy-ready search strategies from parsed topics.',
                  tone: 'bg-violet-50 text-violet-600',
                },
                {
                  icon: BookOpen,
                  title: 'Citation guide',
                  copy: 'Detected style mapped to the right LibGuide link.',
                  tone: 'bg-emerald-50 text-emerald-600',
                },
                {
                  icon: UserRound,
                  title: 'Librarian assignment',
                  copy: 'Subject liaison with email and review ownership.',
                  tone: 'bg-amber-50 text-amber-600',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white/90 p-3 text-left"
                  >
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.tone}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <span>
                      <span className="block text-[11.5px] font-bold text-slate-800">
                        {item.title}
                      </span>
                      <span className="mt-0.5 block text-[10.5px] leading-4 text-slate-500">
                        {item.copy}
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>

            <p className="relative mt-5 text-[10px] font-medium text-slate-400">
              Output includes a visual page preview plus copyable JSON and XML import payloads.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
