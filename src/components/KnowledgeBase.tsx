import { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  Database,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import type { GuideChunk } from '../types';
import { classNames } from '../lib/text';
import { GUIDE_CATEGORIES } from '../data/guides';

interface KnowledgeBaseProps {
  guides: GuideChunk[];
  highlight: { guideId: string; sentenceIds: string[] } | null;
  onAddClick: () => void;
  onReset: () => void;
  onUpdate: (id: string, updates: { title: string; category: string; text: string }) => void;
  onDelete: (guide: GuideChunk) => void;
}

const CATEGORY_STYLES: Record<string, string> = {
  'Access & Discovery': 'border-sky-200 bg-sky-50 text-sky-700',
  'Citations & Research': 'border-violet-200 bg-violet-50 text-violet-700',
  'Spaces & Booking': 'border-emerald-200 bg-emerald-50 text-emerald-700',
  'Resource Sharing': 'border-amber-200 bg-amber-50 text-amber-700',
  'Special Collections': 'border-rose-200 bg-rose-50 text-rose-700',
  Custom: 'border-slate-200 bg-slate-100 text-slate-600',
};

export default function KnowledgeBase({
  guides,
  highlight,
  onAddClick,
  onReset,
  onUpdate,
  onDelete,
}: KnowledgeBaseProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftCategory, setDraftCategory] = useState(GUIDE_CATEGORIES[0]);
  const [draftText, setDraftText] = useState('');

  const totalSentences = guides.reduce((sum, guide) => sum + guide.sentences.length, 0);
  const customCount = guides.filter((guide) => guide.isCustom).length;

  useEffect(() => {
    if (!highlight?.sentenceIds.length) return;
    const targetId = highlight.sentenceIds[0];
    const timer = window.setTimeout(() => {
      const element = document.getElementById(targetId);
      element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
    return () => window.clearTimeout(timer);
  }, [highlight]);

  const startEditing = (guide: GuideChunk) => {
    setEditingId(guide.id);
    setDraftTitle(guide.title);
    setDraftCategory(guide.category);
    setDraftText(guide.text);
  };

  const cancelEditing = () => {
    setEditingId(null);
  };

  const saveEditing = (guide: GuideChunk) => {
    if (!draftTitle.trim() || !draftText.trim()) return;
    onUpdate(guide.id, {
      title: draftTitle.trim(),
      category: draftCategory,
      text: draftText.trim(),
    });
    setEditingId(null);
  };

  return (
    <aside className="flex min-w-0 flex-col gap-3 xl:sticky xl:top-40 xl:max-h-[calc(100vh-11rem)]">
      <section className="shrink-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy/5 text-navy ring-1 ring-navy/10">
              <Database className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-navy">Approved Knowledge Base</h2>
              <p className="mt-0.5 text-[11px] leading-4 text-slate-500">
                {guides.length} chunks · {totalSentences} source sentences
                {customCount > 0 ? ` · ${customCount} custom` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onReset}
            title="Reset to preloaded LibGuides chunks"
            aria-label="Reset knowledge base to preloaded guides"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        <p className="mt-2.5 text-[11px] leading-4 text-slate-500">
          Edit any passage or paste a new guide. Citation chips jump to the exact indexed sentence.
        </p>

        <button
          type="button"
          onClick={onAddClick}
          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-navy to-spring px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
        >
          <Plus className="h-3.5 w-3.5" />
          Add / paste custom guide chunk
        </button>
      </section>

      <div className="subtle-scroll space-y-3 xl:min-h-0 xl:flex-1 xl:overflow-y-auto xl:pr-1">
        {guides.map((guide) => {
          const editing = editingId === guide.id;
          const sentenceHighlights = new Set(
            highlight && highlight.guideId === guide.guideId ? highlight.sentenceIds : [],
          );

          return (
            <article
              key={guide.id}
              className={classNames(
                'rounded-xl border bg-white shadow-sm transition',
                editing
                  ? 'border-spring/40 ring-2 ring-spring/10'
                  : 'border-slate-200 hover:border-slate-300 hover:shadow-card',
              )}
            >
              <div className="p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-md bg-navy px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white">
                      #{guide.guideId}
                    </span>
                    <span
                      className={classNames(
                        'inline-flex rounded-md border px-1.5 py-0.5 text-[10px] font-semibold',
                        CATEGORY_STYLES[guide.category] ?? CATEGORY_STYLES.Custom,
                      )}
                    >
                      {guide.category}
                    </span>
                    {guide.isCustom && (
                      <span className="inline-flex rounded-md border border-dashed border-spring/40 bg-spring-light px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-spring">
                        Custom
                      </span>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-0.5">
                    {editing ? (
                      <>
                        <button
                          type="button"
                          onClick={() => saveEditing(guide)}
                          disabled={!draftTitle.trim() || !draftText.trim()}
                          title="Save changes"
                          aria-label="Save guide changes"
                          className="rounded-md p-1.5 text-emerald-600 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={cancelEditing}
                          title="Cancel editing"
                          aria-label="Cancel editing"
                          className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => startEditing(guide)}
                          title="Edit guide text"
                          aria-label={`Edit ${guide.title}`}
                          className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-spring"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        {guide.isCustom && (
                          <button
                            type="button"
                            onClick={() => onDelete(guide)}
                            title="Remove custom chunk"
                            aria-label={`Remove ${guide.title}`}
                            className="rounded-md p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {editing ? (
                  <div className="mt-2.5 space-y-2.5">
                    <input
                      value={draftTitle}
                      onChange={(event) => setDraftTitle(event.target.value)}
                      className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-spring/60 focus:ring-2 focus:ring-spring/10"
                      aria-label="Guide title"
                    />
                    <select
                      value={draftCategory}
                      onChange={(event) => setDraftCategory(event.target.value)}
                      className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 outline-none focus:border-spring/60 focus:ring-2 focus:ring-spring/10"
                      aria-label="Guide category"
                    >
                      {GUIDE_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                    <textarea
                      value={draftText}
                      onChange={(event) => setDraftText(event.target.value)}
                      rows={7}
                      className="subtle-scroll w-full resize-y rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs leading-5 text-slate-700 outline-none focus:border-spring/60 focus:ring-2 focus:ring-spring/10"
                      aria-label="Guide text"
                    />
                    <p className="text-[10px] text-slate-400">
                      Saving re-indexes this chunk and regenerates sentence anchors.
                    </p>
                  </div>
                ) : (
                  <>
                    <h3 className="mt-2 text-[13px] font-bold leading-5 text-slate-800">
                      {guide.title}
                    </h3>
                    <p className="mt-0.5 text-[11px] leading-4 text-slate-500">{guide.description}</p>
                    <div className="mt-2 rounded-lg border border-slate-100 bg-slate-50/70 px-2.5 py-2 text-[11.5px] leading-[1.65] text-slate-600">
                      {guide.sentences.map((sentence) => (
                        <span
                          key={sentence.id}
                          id={sentence.id}
                          className={classNames(
                            'scroll-mt-40 rounded transition-colors duration-300',
                            sentenceHighlights.has(sentence.id)
                              ? 'bg-amber-200/80 px-0.5 font-medium text-amber-950 ring-1 ring-amber-400/70'
                              : 'hover:bg-slate-100/80',
                          )}
                        >
                          {sentence.text}{' '}
                        </span>
                      ))}
                    </div>
                  </>
                )}

                <div className="mt-2 flex items-center justify-between text-[10px] font-medium text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="h-3 w-3" />
                    {guide.sentences.length} sentences
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Indexed locally
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </aside>
  );
}
