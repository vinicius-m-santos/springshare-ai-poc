import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  Database,
  ExternalLink,
  FileText,
  GraduationCap,
  Info,
  Library,
  ListChecks,
  Mail,
  Search,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import type { LibGuideDraft } from '../types';
import CopyButton from './CopyButton';

interface LibGuidePreviewProps {
  draft: LibGuideDraft;
}

const PAGE_NAV = [
  { label: 'Getting Started', icon: Info },
  { label: 'Recommended Databases', icon: Database },
  { label: 'Search Strategies', icon: Search },
  { label: 'Citation Help', icon: BookOpen },
  { label: 'Liaison Librarian', icon: UserRound },
];

export default function LibGuidePreview({ draft }: LibGuidePreviewProps) {
  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-navy to-spring text-white shadow-lg shadow-spring/20">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-emerald-700">
                  LibGuide draft ready
                </span>
                <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-amber-700">
                  Librarian review required
                </span>
              </div>
              <h2 className="mt-2 text-xl font-bold tracking-tight text-navy">{draft.fullTitle}</h2>
              <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">{draft.summary}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-600">
              <CalendarDays className="h-3 w-3 text-spring" />
              {draft.term}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-600">
              <Library className="h-3 w-3 text-spring" />
              {draft.disciplineLabel}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-600">
              <BookOpen className="h-3 w-3 text-spring" />
              {draft.citation.style}
            </span>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lift">
        <div className="h-1.5 bg-gradient-to-r from-navy via-spring to-cyan-400" />
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-4 py-2.5 sm:px-5">
          <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500">
            <Library className="h-3.5 w-3.5 text-spring" />
            LibGuides CMS · page structure preview
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-emerald-700">
              <ShieldCheck className="h-2.5 w-2.5" />
              Schema valid
            </span>
            <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-500">
              Draft
            </span>
          </div>
        </div>

        <div className="grid lg:grid-cols-[190px_minmax(0,1fr)]">
          <aside className="hidden border-r border-slate-200 bg-slate-50/50 p-4 lg:block">
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">
              Guide pages
            </p>
            <nav className="mt-2.5 space-y-1">
              {PAGE_NAV.map((page, index) => {
                const Icon = page.icon;
                return (
                  <div
                    key={page.label}
                    className={
                      index === 0
                        ? 'flex items-center gap-1.5 rounded-md bg-white px-2 py-1.5 text-[10.5px] font-semibold text-navy shadow-sm ring-1 ring-slate-200'
                        : 'flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[10.5px] font-medium text-slate-500'
                    }
                  >
                    <Icon className={index === 0 ? 'h-3 w-3 text-spring' : 'h-3 w-3 text-slate-400'} />
                    {page.label}
                  </div>
                );
              })}
            </nav>

            <div className="mt-5 rounded-lg border border-slate-200 bg-white p-2.5">
              <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">
                Guide owner
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-navy/5 text-[10px] font-bold text-navy">
                  {draft.librarian.initials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[10px] font-semibold text-slate-700">
                    {draft.librarian.name}
                  </p>
                  <p className="truncate text-[9px] text-slate-400">{draft.librarian.subject}</p>
                </div>
              </div>
            </div>
          </aside>

          <div className="min-w-0 p-4 sm:p-5">
            <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-navy px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                  {draft.courseCode}
                </span>
                <span className="text-[11px] font-semibold text-slate-500">{draft.department}</span>
                <span className="text-[11px] text-slate-300">·</span>
                <span className="text-[11px] text-slate-500">{draft.term}</span>
              </div>
              <h3 className="mt-2 text-lg font-bold tracking-tight text-navy">{draft.fullTitle}</h3>
              <p className="mt-1 text-xs leading-5 text-slate-500">{draft.summary}</p>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-spring" />
                  <h4 className="text-xs font-bold text-slate-800">Recommended Subject Databases</h4>
                </div>
                <span className="text-[9px] font-bold uppercase tracking-wide text-slate-400">
                  {draft.databases.length} selected
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {draft.databases.map((database) => (
                  <div key={database.name} className="flex items-start gap-2.5 px-3.5 py-2.5">
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-sky-50 text-spring ring-1 ring-sky-100">
                      <Database className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-[11.5px] font-bold text-slate-800">{database.name}</p>
                        <a
                          href={database.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-0.5 text-[9px] font-semibold text-spring hover:underline"
                        >
                          Open <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      </div>
                      <p className="mt-0.5 text-[10.5px] leading-4 text-slate-500">
                        {database.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4 text-spring" />
                  <h4 className="text-xs font-bold text-slate-800">Suggested Boolean Search Strings</h4>
                </div>
                <span className="text-[9px] font-bold uppercase tracking-wide text-slate-400">
                  Copy-ready
                </span>
              </div>
              <div className="space-y-2 p-3.5">
                {draft.booleanStrings.map((value, index) => (
                  <div
                    key={`${value}-${index}`}
                    className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-950 px-2.5 py-2"
                  >
                    <code className="min-w-0 flex-1 break-words font-mono text-[10.5px] leading-5 text-slate-200">
                      {value}
                    </code>
                    <CopyButton
                      value={value}
                      tone="dark"
                      iconOnly
                      label="Copy Boolean string"
                      className="h-7 w-7"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-3.5">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-spring" />
                  <h4 className="text-xs font-bold text-slate-800">Citation Guide Link</h4>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  Parsed style: <span className="font-semibold text-slate-700">{draft.citation.style}</span>
                </p>
                <a
                  href={`https://${draft.citation.url}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 rounded-md border border-sky-200 bg-sky-50 px-2 py-1 text-[10px] font-semibold text-spring transition hover:bg-sky-100"
                >
                  {draft.citation.url}
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
                {!draft.citation.detected && (
                  <p className="mt-2 rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-[9.5px] font-medium text-amber-700">
                    No citation style found in the syllabus. Defaulting to general citation help.
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 p-3.5">
                <div className="flex items-center gap-2">
                  <UserRound className="h-4 w-4 text-spring" />
                  <h4 className="text-xs font-bold text-slate-800">Liaison Librarian Assignment</h4>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy/5 text-[11px] font-bold text-navy ring-1 ring-navy/10">
                    {draft.librarian.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[11.5px] font-bold text-slate-800">
                      {draft.librarian.name}
                    </p>
                    <p className="truncate text-[10px] text-slate-500">{draft.librarian.subject}</p>
                  </div>
                </div>
                <a
                  href={`mailto:${draft.librarian.email}`}
                  className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-spring hover:underline"
                >
                  <Mail className="h-3 w-3" />
                  {draft.librarian.email}
                </a>
              </div>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ListChecks className="h-4 w-4 text-spring" />
                    <h4 className="text-xs font-bold text-slate-800">Parsed Course Topics</h4>
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-wide text-slate-400">
                    {draft.topics.length}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {draft.topics.map((topic, index) => (
                    <span
                      key={`${topic}-${index}`}
                      className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[9.5px] font-medium text-slate-600"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ClipboardList className="h-4 w-4 text-spring" />
                    <h4 className="text-xs font-bold text-slate-800">Research Assignments</h4>
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-wide text-slate-400">
                    {draft.assignments.length}
                  </span>
                </div>
                <ul className="mt-2 space-y-1.5">
                  {draft.assignments.map((assignment, index) => (
                    <li key={`${assignment.title}-${index}`} className="flex items-start gap-1.5">
                      <FileText className="mt-0.5 h-3 w-3 shrink-0 text-slate-400" />
                      <p className="text-[10px] leading-4 text-slate-500">
                        <span className="font-semibold text-slate-700">{assignment.title}:</span>{' '}
                        {assignment.detail}
                      </p>
                    </li>
                  ))}
                </ul>
                {draft.sourceRequirements.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {draft.sourceRequirements.map((requirement) => (
                      <span
                        key={requirement}
                        className="rounded-md border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700"
                      >
                        {requirement}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
