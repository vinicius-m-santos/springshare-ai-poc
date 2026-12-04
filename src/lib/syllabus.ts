import type {
  CitationGuide,
  DatabaseRecommendation,
  LiaisonLibrarian,
  LibGuideDraft,
  ResearchAssignment,
} from '../types';
import { initialsFromName, titleCase, unique } from './text';

interface DisciplineConfig {
  key: string;
  label: string;
  keywords: string[];
  databaseOrder: string[];
  liaison: LiaisonLibrarian;
  booleanClause: string;
}

interface DatabaseCatalogEntry {
  name: string;
  description: string;
  url: string;
}

const DISCIPLINES: DisciplineConfig[] = [
  {
    key: 'nursing',
    label: 'Health Sciences',
    keywords: [
      'nursing',
      'clinical',
      'patient',
      'health',
      'evidence-based',
      'evidence based',
      'pico',
      'cinahl',
      'medical',
      'medicine',
      'care',
      'therapeutic',
      'pharmacology',
      'diagnosis',
      'healthcare',
      'guideline',
    ],
    databaseOrder: ['CINAHL Complete', 'PubMed', 'Cochrane Library', 'JBI EBP Database', 'Scopus'],
    liaison: {
      name: 'Sarah Whitfield, MLIS',
      email: 'sarah.whitfield@university.edu',
      subject: 'Health Sciences & Nursing',
      initials: 'SW',
    },
    booleanClause: '"evidence-based" OR "systematic review"',
  },
  {
    key: 'biology',
    label: 'Life Sciences',
    keywords: [
      'molecular',
      'genetic',
      'genetics',
      'gene',
      'dna',
      'rna',
      'cell',
      'biology',
      'biological',
      'crispr',
      'genomics',
      'protein',
      'ecology',
      'organism',
      'microbiology',
      'bioinformatics',
      'sequencing',
    ],
    databaseOrder: ['PubMed', 'Web of Science', 'Scopus', 'BioOne', 'Academic Search Complete'],
    liaison: {
      name: 'Dr. Maya Chen',
      email: 'maya.chen@university.edu',
      subject: 'Life Sciences & Biology',
      initials: 'MC',
    },
    booleanClause: '"peer-reviewed" OR review',
  },
  {
    key: 'history',
    label: 'Humanities & History',
    keywords: [
      'history',
      'historical',
      'cold war',
      'archive',
      'archives',
      'primary source',
      'manuscript',
      'century',
      'war',
      'revolution',
      'diplomacy',
      'decolonization',
      'oral history',
      'politics',
      'humanities',
    ],
    databaseOrder: [
      'JSTOR',
      'ProQuest Historical Newspapers',
      'Gale Primary Sources',
      'America: History & Life',
      'Web of Science',
    ],
    liaison: {
      name: 'Dr. Priya Raman',
      email: 'priya.raman@university.edu',
      subject: 'History & Humanities',
      initials: 'PR',
    },
    booleanClause: '"primary source" OR archive',
  },
  {
    key: 'general',
    label: 'Multidisciplinary',
    keywords: [],
    databaseOrder: [
      'Academic Search Complete',
      'JSTOR',
      'Web of Science',
      'Scopus',
      'ProQuest Central',
    ],
    liaison: {
      name: 'Reference & Instruction Team',
      email: 'library.reference@university.edu',
      subject: 'Multidisciplinary Research',
      initials: 'RI',
    },
    booleanClause: 'review OR study',
  },
];

const DATABASE_ALIASES: Record<string, string[]> = {
  'CINAHL Complete': ['cinahl'],
  'Web of Science': ['web of science', 'wos'],
  'America: History & Life': ['america: history & life', 'america history and life'],
  'Academic Search Complete': ['academic search complete', 'ebsco academic search'],
};

const DATABASE_CATALOG: Record<string, DatabaseCatalogEntry> = {
  'CINAHL Complete': {
    name: 'CINAHL Complete',
    description: 'Comprehensive nursing and allied health index with evidence-based practice content.',
    url: 'https://www.ebsco.com/products/cinahl-databases',
  },
  PubMed: {
    name: 'PubMed',
    description: 'Biomedical and life sciences literature from MEDLINE, including clinical trials.',
    url: 'https://pubmed.ncbi.nlm.nih.gov',
  },
  'Cochrane Library': {
    name: 'Cochrane Library',
    description: 'High-quality systematic reviews and meta-analyses for clinical decision-making.',
    url: 'https://www.cochranelibrary.com',
  },
  'JBI EBP Database': {
    name: 'JBI EBP Database',
    description: 'Evidence summaries, recommended practices, and systematic review resources.',
    url: 'https://jbi.global',
  },
  Scopus: {
    name: 'Scopus',
    description: 'Broad interdisciplinary abstract and citation database with citation tracking.',
    url: 'https://www.scopus.com',
  },
  'Web of Science': {
    name: 'Web of Science',
    description: 'Curated citation index for tracing scholarly impact across disciplines.',
    url: 'https://www.webofscience.com',
  },
  BioOne: {
    name: 'BioOne',
    description: 'Scholarly bioscience research with a focus on organismal and ecological studies.',
    url: 'https://bioone.org',
  },
  'Academic Search Complete': {
    name: 'Academic Search Complete',
    description: 'Multi-disciplinary full-text database covering the sciences, social sciences, and humanities.',
    url: 'https://www.ebsco.com/products/academic-search-complete',
  },
  JSTOR: {
    name: 'JSTOR',
    description: 'Digitized journals, books, and primary sources in the humanities and social sciences.',
    url: 'https://www.jstor.org',
  },
  'ProQuest Historical Newspapers': {
    name: 'ProQuest Historical Newspapers',
    description: 'Full-page historical newspaper archives with primary reporting and advertisements.',
    url: 'https://about.proquest.com/en/products-services/pq-hist-news/',
  },
  'Gale Primary Sources': {
    name: 'Gale Primary Sources',
    description: 'Digitized archives, manuscripts, newspapers, and historical documents.',
    url: 'https://www.gale.com/primary-sources',
  },
  'America: History & Life': {
    name: 'America: History & Life',
    description: 'Historical coverage of the United States and Canada from prehistory to the present.',
    url: 'https://www.ebsco.com/products/america-history-and-life',
  },
  'ProQuest Central': {
    name: 'ProQuest Central',
    description: 'Large multidisciplinary collection spanning scholarly journals, news, and reports.',
    url: 'https://about.proquest.com/en/products-services/pq-central/',
  },
};

interface CitationDefinition {
  base: string;
  pattern: RegExp;
  defaultEdition: string;
  guideId: string;
}

const CITATION_DEFINITIONS: CitationDefinition[] = [
  { base: 'APA', pattern: /\bAPA(?:\s*(\d{1,2})(?:st|nd|rd|th)?)?/i, defaultEdition: '7th', guideId: '219' },
  { base: 'MLA', pattern: /\bMLA(?:\s*(\d{1,2})(?:st|nd|rd|th)?)?/i, defaultEdition: '9th', guideId: '219' },
  {
    base: 'Chicago',
    pattern: /\bChicago(?:\s*(\d{1,2})(?:st|nd|rd|th)?)?/i,
    defaultEdition: '17th',
    guideId: '224',
  },
  { base: 'CSE', pattern: /\bCSE(?:\s*(\d{1,2})(?:st|nd|rd|th)?)?/i, defaultEdition: '9th', guideId: '226' },
  { base: 'AMA', pattern: /\bAMA(?:\s*(\d{1,2})(?:st|nd|rd|th)?)?/i, defaultEdition: '11th', guideId: '226' },
  { base: 'IEEE', pattern: /\bIEEE(?:\s*(\d{1,2})(?:st|nd|rd|th)?)?/i, defaultEdition: '', guideId: '230' },
];

const SECTION_START = new RegExp(
  '^(course description|description|learning objectives|course topics|topics|weekly topics|course schedule|schedule|course outline|lecture topics|modules|units|research assignments?|assignments?|major project|final project|course project|assessment|grading|citation style|liaison librarian|required readings|textbooks?|policies)\\b',
  'i',
);

function ordinalSuffix(value: string): string {
  const number = Number(value);
  if (!Number.isFinite(number)) return 'th';
  if (number % 100 >= 11 && number % 100 <= 13) return 'th';
  switch (number % 10) {
    case 1:
      return 'st';
    case 2:
      return 'nd';
    case 3:
      return 'rd';
    default:
      return 'th';
  }
}

function detectDiscipline(text: string): DisciplineConfig {
  const lower = text.toLowerCase();
  let winner = DISCIPLINES[DISCIPLINES.length - 1];
  let bestScore = 0;

  for (const discipline of DISCIPLINES) {
    const score = discipline.keywords.reduce((sum, keyword) => {
      const occurrences = lower.split(keyword).length - 1;
      return sum + Math.max(0, occurrences);
    }, 0);

    if (score > bestScore) {
      bestScore = score;
      winner = discipline;
    }
  }

  return winner;
}

function detectCitation(text: string): CitationGuide {
  for (const definition of CITATION_DEFINITIONS) {
    const match = text.match(definition.pattern);
    if (!match) continue;

    const editionNumber = match[1];
    let style: string;
    if (definition.base === 'IEEE') {
      style = 'IEEE citation style';
    } else {
      const edition = editionNumber
        ? `${editionNumber}${ordinalSuffix(editionNumber)}`
        : definition.defaultEdition;
      style = `${definition.base} ${edition} edition`;
    }

    return {
      style,
      guideId: definition.guideId,
      url: `libguides.university.edu/${definition.guideId}`,
      detected: true,
    };
  }

  return {
    style: 'Not specified',
    guideId: '219',
    url: 'libguides.university.edu/219',
    detected: false,
  };
}

function stripListPrefix(value: string): string {
  return value
    .replace(/^[-*•▪◦]\s+/, '')
    .replace(/^\d+[.)]\s+/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanTopic(value: string): string {
  return stripListPrefix(value)
    .replace(/^(week|module|unit|topic)\s+\d+\s*[:\-–—]\s*/i, '')
    .replace(/\b(19|20)\d{2}(?:\s*[–-]\s*(?:19|20)?\d{2,4})?\b/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[,;:.]+$/g, '')
    .trim();
}

function extractTopics(lines: string[]): string[] {
  const weekLines = lines
    .filter((line) => /^(week|module|unit|topic)\s+\d+/i.test(line))
    .map(cleanTopic)
    .filter(Boolean);

  if (weekLines.length) {
    return unique(weekLines).slice(0, 12);
  }

  const headingIndex = lines.findIndex((line) =>
    /^(course topics|topics|weekly topics|course schedule|schedule|course outline|modules|units|lecture topics)\s*:?\s*$/i.test(
      line,
    ),
  );

  if (headingIndex >= 0) {
    const collected: string[] = [];
    for (let index = headingIndex + 1; index < lines.length; index += 1) {
      const line = lines[index];
      if (SECTION_START.test(line)) break;
      const cleaned = cleanTopic(line);
      if (!cleaned) continue;
      if (/\b(citation|librarian|assignment|grade|policy)\b/i.test(cleaned)) continue;
      collected.push(cleaned);
      if (collected.length >= 12) break;
    }
    if (collected.length) return unique(collected);
  }

  const bullets = lines
    .filter((line) => /^[-*•▪◦]\s+/.test(line))
    .map(cleanTopic)
    .filter((line) => line.split(/\s+/).length >= 2)
    .filter((line) => !/\b(citation|librarian|grade|policy)\b/i.test(line));

  if (bullets.length) return unique(bullets).slice(0, 10);

  return ['Course overview'];
}

function deriveAssignmentTitle(text: string): string {
  const lower = text.toLowerCase();
  if (/systematic review/.test(lower)) return 'Systematic Review Protocol';
  if (/literature review/.test(lower)) return 'Literature Review';
  if (/annotated bibliography/.test(lower)) return 'Annotated Bibliography';
  if (/evidence synthesis/.test(lower)) return 'Evidence Synthesis Paper';
  if (/primary source dossier/.test(lower)) return 'Primary Source Dossier';
  if (/interpretive essay/.test(lower)) return 'Interpretive Essay';
  if (/research paper/.test(lower)) return 'Research Paper';
  if (/presentation/.test(lower)) return 'Research Presentation';
  if (/proposal/.test(lower)) return 'Research Proposal';
  if (/essay/.test(lower)) return 'Essay';
  return 'Research Deliverable';
}

function toAssignment(line: string, index: number): ResearchAssignment {
  const cleaned = stripListPrefix(line);
  const colonIndex = cleaned.indexOf(':');
  const hasTitlePrefix = colonIndex > 2 && colonIndex <= 72;
  const rawTitle = hasTitlePrefix ? cleaned.slice(0, colonIndex) : deriveAssignmentTitle(cleaned);
  const detail = hasTitlePrefix ? cleaned.slice(colonIndex + 1).trim() : cleaned;
  const fallbackTitle = rawTitle.trim() || `Deliverable ${index + 1}`;

  return {
    title: titleCase(fallbackTitle),
    detail: /[.!?]$/.test(detail) ? detail : `${detail}.`,
  };
}

function extractAssignments(lines: string[]): ResearchAssignment[] {
  const headingIndex = lines.findIndex((line) =>
    /^(research assignments?|assignments?|major project|final project|course project|assessment)\s*:?\s*$/i.test(
      line,
    ),
  );

  const collected: string[] = [];

  if (headingIndex >= 0) {
    for (let index = headingIndex + 1; index < lines.length; index += 1) {
      const line = lines[index];
      if (SECTION_START.test(line)) break;
      if (/^[-*•▪◦]\s+/.test(line) || line.split(/\s+/).length >= 6) {
        collected.push(line);
      }
    }
  }

  if (!collected.length) {
    const assignmentPattern =
      /(literature review|annotated bibliography|research paper|research project|systematic review|evidence synthesis|primary source dossier|interpretive essay|presentation|proposal)/i;
    for (const line of lines) {
      if (SECTION_START.test(line)) continue;
      if (/citation style/i.test(line)) continue;
      if (assignmentPattern.test(line)) collected.push(line);
    }
  }

  return collected
    .map(stripListPrefix)
    .filter(Boolean)
    .slice(0, 6)
    .map((line, index) => toAssignment(line, index));
}

function extractSourceRequirements(text: string): string[] {
  const pattern =
    /\b(\d+)\s+((?:[a-z][a-z-]*\s+){0,2}(?:sources?|articles?|studies|study|guidelines?|books?|manuscripts?|newspapers?|documents?))\b/gi;
  const requirements: string[] = [];
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    const count = match[1];
    const phrase = match[2].replace(/\s+(?:with|and|that|which|from|for|citing|using)$/i, '').trim();
    requirements.push(`${count} ${phrase}`);
  }

  return unique(requirements);
}

const PHRASE_PREFIXES = new RegExp(
  '^(foundations? of|introduction to|overview of|principles of|origins of|issues in|topics in|studies in|history of|survey of)\\s+',
  'i',
);

const DROP_SEGMENTS = new Set([
  'foundations',
  'introduction',
  'overview',
  'principles',
  'origins',
  'levels',
  'issues',
  'topics',
  'studies',
  'appraisal',
  'asking',
  'searching',
  'translating',
  'the',
]);

const TRAILING_NOISE = new Set([
  'mechanisms',
  'mechanism',
  'practices',
  'practice',
  'issues',
  'applications',
  'techniques',
  'methods',
  'frameworks',
  'concepts',
]);

function extractKeyPhrases(topics: string[]): string[] {
  const phrases: string[] = [];

  for (const topic of topics) {
    let cleaned = topic.replace(PHRASE_PREFIXES, '');
    cleaned = cleaned.replace(/^\s*(the|a|an)\s+/i, '');
    const segments = cleaned
      .split(/\s+(?:of|and|for|in|with|to|on|through|into)\s+|[,:;–—]/i)
      .map((segment) => segment.trim())
      .filter(Boolean);

    for (let segment of segments) {
      segment = segment.replace(/^\s*(the|a|an)\s+/i, '').trim();
      if (!segment) continue;
      if (DROP_SEGMENTS.has(segment.toLowerCase())) continue;

      const words = segment.split(/\s+/).filter(Boolean);
      while (words.length > 3 && TRAILING_NOISE.has(words[words.length - 1].toLowerCase())) {
        words.pop();
      }
      const phrase = words.join(' ').trim();
      if (phrase.length < 2) continue;
      if (/^\d+$/.test(phrase)) continue;
      phrases.push(phrase);
    }
  }

  return unique(phrases);
}

function quoteBoolean(term: string): string {
  return /\s/.test(term) ? `"${term}"` : term;
}

function buildBooleanStrings(topics: string[], discipline: DisciplineConfig): string[] {
  const phrases = extractKeyPhrases(topics);
  const fallbacks = ['research', 'review', 'study', 'analysis', 'method'];
  const term = (index: number): string =>
    quoteBoolean(phrases[index] ?? fallbacks[index % fallbacks.length]);

  const strings = [
    `${term(0)} AND (${term(1)} OR ${term(2)})`,
    `(${term(3)} OR ${term(4)}) AND (${discipline.booleanClause})`,
    `(${term(5)} OR ${term(6)}) AND (${discipline.booleanClause})`,
  ];

  return unique(strings);
}

function detectDatabases(
  text: string,
  discipline: DisciplineConfig,
): DatabaseRecommendation[] {
  const lower = text.toLowerCase();
  const explicit = Object.values(DATABASE_CATALOG)
    .filter((entry) => {
      const aliases = DATABASE_ALIASES[entry.name] ?? [entry.name];
      return aliases.some((alias) => lower.includes(alias.toLowerCase()));
    })
    .map((entry) => entry.name);

  const orderedNames = unique([...explicit, ...discipline.databaseOrder]).slice(0, 5);
  const reason = `Selected for ${discipline.label} coursework and the parsed research assignment.`;

  return orderedNames
    .map((name) => DATABASE_CATALOG[name])
    .filter((entry): entry is DatabaseCatalogEntry => Boolean(entry))
    .map((entry) => ({
      name: entry.name,
      description: entry.description,
      url: entry.url,
      reason,
    }));
}

function detectLibrarian(text: string, discipline: DisciplineConfig): LiaisonLibrarian {
  const line = text
    .split(/\r?\n/)
    .map((value) => value.trim())
    .find((value) => /liaison librarian/i.test(value));

  if (!line) return discipline.liaison;

  const after = line.replace(/^.*?liaison librarian\s*[:\-]?\s*/i, '').trim();
  const email = after.match(/[\w.+-]+@[\w.-]+\.\w+/)?.[0];
  const name = after
    .replace(/\([^)]*\)/g, '')
    .replace(/[\w.+-]+@[\w.-]+\.\w+/g, '')
    .replace(/,\s*(MLIS|MLS|MEd|PhD|MA|MSc|MFA)\b/gi, '')
    .replace(/[,\-–—]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!name || /^(name|tbd|librarian)$/i.test(name)) return discipline.liaison;

  return {
    name,
    email: email ?? discipline.liaison.email,
    subject: discipline.liaison.subject,
    initials: initialsFromName(name),
  };
}

function normaliseLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+$/g, '').trim())
    .filter(Boolean);
}

export function parseSyllabus(text: string): LibGuideDraft {
  const lines = normaliseLines(text);
  const discipline = detectDiscipline(text);
  const citation = detectCitation(text);

  const courseMatch = text.match(/\b([A-Z]{2,5})\s*[- ]?(\d{3,4})\s*[:\-–—]\s*([^\n]+)/);
  const courseCode = courseMatch ? `${courseMatch[1]} ${courseMatch[2]}` : 'COURSE';
  const courseTitle = courseMatch
    ? courseMatch[3].replace(/\s+/g, ' ').trim()
    : lines[0] ?? 'Custom Course';

  const departmentMatch = text.match(/Department of ([A-Za-z&,\s]+?)(?:\s*[—–-]\s*|\n|$)/i);
  const department = departmentMatch ? departmentMatch[1].trim() : discipline.label;

  const termMatch = text.match(/\b(Spring|Summer|Fall|Winter|Autumn)\s+(\d{4})\b/i);
  const term = termMatch ? `${titleCase(termMatch[1])} ${termMatch[2]}` : 'Current Term';

  const topics = extractTopics(lines);
  const assignments = extractAssignments(lines);
  const sourceRequirements = extractSourceRequirements(text);
  const databases = detectDatabases(text, discipline);
  const booleanStrings = buildBooleanStrings(topics, discipline);
  const librarian = detectLibrarian(text, discipline);

  const fullTitle = courseCode === 'COURSE' ? courseTitle : `${courseCode}: ${courseTitle}`;
  const summary = `Draft LibGuide for ${fullTitle}. Parsed ${topics.length} course topics, ${assignments.length} research deliverables, and ${databases.length} recommended databases for ${discipline.label.toLowerCase()} research.`;

  const parsedAt = new Date().toISOString();

  const payload: Record<string, unknown> = {
    schema: 'springshare.libguides.import/v1',
    generated_by: 'SpringAI Lab PoC — deterministic syllabus parser',
    generated_at: parsedAt,
    status: 'draft',
    requires_librarian_review: true,
    source: {
      course_code: courseCode,
      course_title: courseTitle,
      term,
      department,
      discipline: discipline.label,
      citation_style: citation.style,
    },
    guide: {
      title: fullTitle,
      code: courseCode,
      description: summary,
      owner: {
        name: librarian.name,
        email: librarian.email,
        subject: librarian.subject,
      },
      pages: [
        {
          title: 'Getting Started',
          type: 'standard',
          body: `Research guide for ${fullTitle}. Begin with the recommended databases below, then use the suggested Boolean strings as a starting point for your search.`,
        },
        {
          title: 'Recommended Subject Databases',
          type: 'database-list',
          items: databases.map((database) => ({
            name: database.name,
            description: database.description,
            url: database.url,
          })),
        },
        {
          title: 'Search Strategies',
          type: 'rich-text',
          boolean_strings: booleanStrings,
        },
        {
          title: 'Citation Help',
          type: 'link',
          citation_style: citation.style,
          url: citation.url,
        },
        {
          title: 'Liaison Librarian',
          type: 'profile',
          name: librarian.name,
          email: librarian.email,
          subject: librarian.subject,
        },
      ],
      topics,
      research_assignments: assignments.map((assignment) => ({
        title: assignment.title,
        detail: assignment.detail,
      })),
      source_requirements: sourceRequirements,
    },
  };

  return {
    courseCode,
    courseTitle,
    fullTitle,
    term,
    department,
    discipline: discipline.key,
    disciplineLabel: discipline.label,
    citation,
    topics,
    assignments,
    sourceRequirements,
    databases,
    booleanStrings,
    librarian,
    summary,
    payload,
    parsedAt,
  };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function xmlTagName(key: string): string {
  return key.replace(/[^A-Za-z0-9_-]/g, '_');
}

function valueToXml(value: unknown, tag: string, depth: number): string {
  const pad = '  '.repeat(depth);
  const safeTag = xmlTagName(tag);

  if (Array.isArray(value)) {
    if (!value.length) return `${pad}<${safeTag} />`;
    const childTag = safeTag.endsWith('s') ? safeTag.slice(0, -1) : 'item';
    const rows = value.map((item) => valueToXml(item, childTag, depth + 1));
    return `${pad}<${safeTag}>\n${rows.join('\n')}\n${pad}</${safeTag}>`;
  }

  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>);
    const rows = entries.map(([key, child]) => valueToXml(child, key, depth + 1));
    return `${pad}<${safeTag}>\n${rows.join('\n')}\n${pad}</${safeTag}>`;
  }

  if (value === null || value === undefined) return `${pad}<${safeTag} />`;
  return `${pad}<${safeTag}>${escapeXml(String(value))}</${safeTag}>`;
}

export function draftToXml(payload: Record<string, unknown>): string {
  const body = Object.entries(payload)
    .map(([key, value]) => valueToXml(value, key, 1))
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<libguides_import>\n${body}\n</libguides_import>`;
}
