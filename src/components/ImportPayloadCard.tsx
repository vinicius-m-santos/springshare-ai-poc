import { useMemo, useState } from 'react';
import { Braces, Download, FileCode2, ShieldCheck } from 'lucide-react';
import type { LibGuideDraft } from '../types';
import { draftToXml } from '../lib/syllabus';
import { downloadText } from '../lib/text';
import CopyButton from './CopyButton';

interface ImportPayloadCardProps {
  draft: LibGuideDraft;
}

type PayloadFormat = 'json' | 'xml';

export default function ImportPayloadCard({ draft }: ImportPayloadCardProps) {
  const [format, setFormat] = useState<PayloadFormat>('json');

  const json = useMemo(() => JSON.stringify(draft.payload, null, 2), [draft]);
  const xml = useMemo(() => draftToXml(draft.payload), [draft]);
  const payload = format === 'json' ? json : xml;
  const filename = `${draft.courseCode.toLowerCase().replace(/\s+/g, '-')}-libguide.${format}`;

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-4 py-3 sm:px-5">
        <div className="flex items-start gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-white shadow-sm">
            <Braces className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-navy">LibGuides CMS import payload</h2>
            <p className="mt-0.5 text-[10.5px] text-slate-500">
              schema springshare.libguides.import/v1 · draft · librarian review required
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-0.5">
          {(['json', 'xml'] as PayloadFormat[]).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setFormat(option)}
              className={
                format === option
                  ? 'inline-flex items-center gap-1 rounded-md bg-navy px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white'
                  : 'inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-500 transition hover:bg-slate-100 hover:text-slate-700'
              }
            >
              {option === 'json' ? <Braces className="h-3 w-3" /> : <FileCode2 className="h-3 w-3" />}
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden bg-slate-950">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3.5 py-2.5">
          <div className="flex items-center gap-2 text-[10px] font-medium text-slate-400">
            <span className="font-mono text-slate-300">{filename}</span>
            <span className="h-1 w-1 rounded-full bg-slate-600" />
            <span>{payload.length.toLocaleString()} chars</span>
            <span className="h-1 w-1 rounded-full bg-slate-600" />
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <ShieldCheck className="h-3 w-3" />
              Validated draft
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <CopyButton
              key={format}
              value={payload}
              tone="dark"
              label={`Copy ${format.toUpperCase()}`}
              copiedLabel="Copied"
            />
            <button
              type="button"
              onClick={() =>
                downloadText(
                  filename,
                  payload,
                  format === 'json' ? 'application/json' : 'application/xml',
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/20 hover:text-white"
            >
              <Download className="h-3.5 w-3.5" />
              Download
            </button>
          </div>
        </div>
        <pre className="subtle-scroll max-h-[420px] overflow-auto px-3.5 py-3 text-[10.5px] leading-[1.6] text-slate-300">
          {payload}
        </pre>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/60 px-4 py-2.5 text-[10px] text-slate-500">
        <span>One-click import-ready payload for LibGuides CMS.</span>
        <span className="font-mono">status: draft · requires_librarian_review: true</span>
      </div>
    </section>
  );
}
