import { FormEvent, useEffect, useState } from 'react';
import { AlertTriangle, BookOpen, Database, Plus, X } from 'lucide-react';
import { GUIDE_CATEGORIES } from '../data/guides';

interface NewGuideInput {
  guideId: string;
  title: string;
  category: string;
  text: string;
}

interface AddGuideModalProps {
  open: boolean;
  nextGuideNumber: string;
  onClose: () => void;
  onSubmit: (input: NewGuideInput) => void;
}

export default function AddGuideModal({
  open,
  nextGuideNumber,
  onClose,
  onSubmit,
}: AddGuideModalProps) {
  const [guideId, setGuideId] = useState(nextGuideNumber);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(GUIDE_CATEGORIES[0]);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setGuideId(nextGuideNumber);
    setTitle('');
    setCategory(GUIDE_CATEGORIES[0]);
    setText('');
    setError(null);
  }, [open, nextGuideNumber]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setError('Add a manifest title for this guide chunk.');
      return;
    }
    if (text.trim().length < 40) {
      setError('Paste at least a short paragraph so the retrieval engine has enough context.');
      return;
    }
    onSubmit({
      guideId: guideId.trim() || nextGuideNumber,
      title: title.trim(),
      category,
      text: text.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-guide-title"
        className="animate-fade-up flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-50/80 px-5 py-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-navy to-spring text-white shadow-sm">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 id="add-guide-title" className="text-base font-bold text-navy">
                Add a custom LibGuide chunk
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Paste approved guide text. It is indexed locally and queryable immediately.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700"
            aria-label="Close add guide dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="subtle-scroll min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
            <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
              <label className="block">
                <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  Guide number
                </span>
                <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 px-3">
                  <span className="text-sm font-semibold text-slate-400">#</span>
                  <input
                    value={guideId}
                    onChange={(event) => setGuideId(event.target.value.replace(/[^\w-]/g, ''))}
                    className="w-full bg-transparent py-2 text-sm font-semibold text-slate-800 outline-none"
                    placeholder={nextGuideNumber}
                  />
                </div>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  Guide title
                </span>
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-spring/60 focus:ring-2 focus:ring-spring/20"
                  placeholder="e.g. Chemistry Lab Safety & SDS Access"
                  autoFocus
                />
              </label>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-500">
                Category
              </span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-spring/60 focus:ring-2 focus:ring-spring/20"
              >
                {GUIDE_CATEGORIES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-500">
                Approved guide text
              </span>
              <textarea
                value={text}
                onChange={(event) => setText(event.target.value)}
                rows={7}
                className="subtle-scroll w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm leading-6 text-slate-800 outline-none transition focus:border-spring/60 focus:ring-2 focus:ring-spring/20"
                placeholder="Paste LibGuide text here. Include full sentences with policies, steps, links, or rules so citations can anchor to exact source text."
              />
            </label>

            <div className="flex items-start gap-2 rounded-lg border border-sky-100 bg-sky-50/70 px-3 py-2.5 text-xs text-sky-800">
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
              <p>
                The chunk is split into sentences, indexed with BM25, and shown in the knowledge
                base sidebar. No content leaves this browser tab.
              </p>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-5 py-3.5">
            <p className="hidden text-[11px] text-slate-500 sm:block">
              Sentence-level citations are generated automatically.
            </p>
            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-navy to-spring px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
              >
                <Plus className="h-4 w-4" />
                Add to knowledge base
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
