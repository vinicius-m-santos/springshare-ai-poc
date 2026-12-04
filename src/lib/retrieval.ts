import type {
  AnalyzeResult,
  AnswerBlock,
  EcosystemAction,
  EscalationTicket,
  GuideChunk,
  Intent,
  ScoredChunk,
} from '../types';
import { tokenize, unique } from './text';

const GUARDRAIL_THRESHOLD = 25;
const BM25_K1 = 1.5;
const BM25_B = 0.75;

const INTENT_PATTERNS: Array<{ intent: Intent; pattern: RegExp }> = [
  {
    intent: 'booking',
    pattern: /\b(study room|quiet room|meeting room|room booking|room reservation|libcal|(?:book|reserve) (?:a |an |the )?(?:(?:quiet|study|group|collaboration) ){0,2}room)\b/i,
  },
  {
    intent: 'citation',
    pattern: /\b(cite|citation|citing|apa|mla|chicago|zotero|bibliography|works cited|reference list)\b/i,
  },
  {
    intent: 'access',
    pattern: /\b(jstor|pubmed|ezproxy|vpn|off[- ]campus|remote access|database access|netid|login)\b/i,
  },
  {
    intent: 'interlibrary-loan',
    pattern: /\b(interlibrary|inter[- ]library|illiad|ill|loan|article request|book request)\b/i,
  },
  {
    intent: 'special-collections',
    pattern: /\b(special collections|rare book|rare books|archive|archives|manuscript|pencil|reading room)\b/i,
  },
];

const INTENT_GUIDES: Record<Intent, string[]> = {
  access: ['104'],
  booking: ['305'],
  citation: ['219'],
  'interlibrary-loan': ['412'],
  'special-collections': ['508'],
};

const INTENT_LIAISONS: Record<Intent, string> = {
  access: 'Research Help Desk — Access & Discovery',
  booking: 'Access Services — Spaces & Booking',
  citation: 'Research & Instruction — Citation Support',
  'interlibrary-loan': 'Resource Sharing — ILLiad',
  'special-collections': 'Special Collections & Rare Books',
};

interface IndexedChunk {
  chunk: GuideChunk;
  tokens: string[];
  termSet: Set<string>;
  length: number;
}

interface SentenceMatch {
  id: string;
  text: string;
  index: number;
  score: number;
}

function detectIntents(query: string): Intent[] {
  return INTENT_PATTERNS.filter(({ pattern }) => pattern.test(query)).map(({ intent }) => intent);
}

function buildIndex(guides: GuideChunk[]): {
  docs: IndexedChunk[];
  df: Map<string, number>;
  avgdl: number;
  idf: (term: string) => number;
} {
  const docs = guides.map((chunk) => {
    const tokens = tokenize(`${chunk.title} ${chunk.description} ${chunk.text}`);
    return {
      chunk,
      tokens,
      termSet: new Set(tokens),
      length: tokens.length,
    };
  });

  const df = new Map<string, number>();
  for (const doc of docs) {
    for (const term of doc.termSet) {
      df.set(term, (df.get(term) ?? 0) + 1);
    }
  }

  const totalLength = docs.reduce((sum, doc) => sum + doc.length, 0);
  const avgdl = docs.length ? totalLength / docs.length : 1;
  const totalDocs = Math.max(1, docs.length);

  const idf = (term: string): number => {
    const frequency = df.get(term) ?? 0;
    return Math.log(1 + (totalDocs - frequency + 0.5) / (frequency + 0.5));
  };

  return { docs, df, avgdl, idf };
}

function bm25Score(
  queryTerms: string[],
  doc: IndexedChunk,
  avgdl: number,
  idf: (term: string) => number,
): number {
  const counts = new Map<string, number>();
  for (const term of doc.tokens) {
    counts.set(term, (counts.get(term) ?? 0) + 1);
  }

  let score = 0;
  const lengthNorm = 1 - BM25_B + BM25_B * (doc.length / Math.max(1, avgdl));

  for (const term of queryTerms) {
    const frequency = counts.get(term) ?? 0;
    if (!frequency) continue;
    const numerator = frequency * (BM25_K1 + 1);
    const denominator = frequency + BM25_K1 * lengthNorm;
    score += idf(term) * (numerator / denominator);
  }

  return score;
}

function rankSentences(
  chunk: GuideChunk,
  queryTerms: string[],
  idf: (term: string) => number,
  limit: number,
): SentenceMatch[] {
  const uniqueTerms = unique(queryTerms);
  const matches: SentenceMatch[] = chunk.sentences.map((sentence, index) => {
    const sentenceTerms = new Set(tokenize(sentence.text));
    const matched = uniqueTerms.filter((term) => sentenceTerms.has(term));
    const score = matched.reduce((sum, term) => sum + idf(term), 0);
    return {
      id: sentence.id,
      text: sentence.text,
      index,
      score: matched.length ? score + matched.length * 0.01 : 0,
    };
  });

  return matches
    .filter((match) => match.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .sort((a, b) => a.index - b.index);
}

function hashString(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index);
    hash |= 0;
  }
  return Math.abs(hash);
}

function buildTicket(
  query: string,
  confidence: number,
  topChunks: ScoredChunk[],
  intents: Intent[],
): EscalationTicket {
  const top = topChunks[0];
  const year = new Date().getFullYear();
  const ticketNumber = (hashString(query) % 9000) + 1000;
  const suggestedLibrarian = intents.length
    ? INTENT_LIAISONS[intents[0]]
    : 'Research Help Desk — General Reference';

  return {
    ticket_id: `LIB-${year}-${ticketNumber}`,
    source_system: 'SpringAI Lab / LibAnswers',
    queue: 'Research Help Desk',
    priority: 'Normal',
    status: 'open',
    subject: `Grounded answer unavailable: ${query.slice(0, 90)}${query.length > 90 ? '…' : ''}`,
    patron_question: query,
    grounding_confidence: Number(confidence.toFixed(1)),
    guardrail: {
      triggered: true,
      threshold: GUARDRAIL_THRESHOLD,
      reason: 'No approved LibGuides passage met the minimum grounding threshold.',
    },
    retrieval: {
      method: 'BM25 + intent classifier',
      top_chunk: top && top.score > 0 ? `Guide #${top.chunk.guideId} — ${top.chunk.title}` : null,
      top_score: Number((top?.score ?? 0).toFixed(3)),
      matched_terms: top?.matchedTerms ?? [],
    },
    suggested_librarian: suggestedLibrarian,
    recommended_action:
      'Route to a librarian for manual review. Do not generate or send an ungrounded answer to the patron.',
    created_at: new Date().toISOString(),
  };
}

export function analyzeQuery(query: string, guides: GuideChunk[]): AnalyzeResult {
  const startTime = performance.now();
  const trimmedQuery = query.trim();
  const queryTokens = tokenize(trimmedQuery);
  const queryTermSet = unique(queryTokens);
  const intents = detectIntents(trimmedQuery);
  const { docs, avgdl, idf } = buildIndex(guides);

  const scored: ScoredChunk[] = docs
    .map((doc) => {
      const score = bm25Score(queryTokens, doc, avgdl, idf);
      const matchedTerms = queryTermSet.filter((term) => doc.termSet.has(term));
      return {
        chunk: doc.chunk,
        score,
        matchedTerms,
        relativeScore: 0,
      };
    })
    .sort((a, b) => b.score - a.score || a.chunk.guideId.localeCompare(b.chunk.guideId));

  const topScore = scored[0]?.score ?? 0;
  for (const item of scored) {
    item.relativeScore = topScore > 0 ? item.score / topScore : 0;
  }

  const topChunks = scored.slice(0, 3);
  const relevant = scored.filter((item) => item.score > 0).slice(0, 3);

  const totalWeight = queryTermSet.reduce((sum, term) => sum + idf(term), 0);
  const relevantIds = new Set(relevant.map((item) => item.chunk.id));
  const relevantDocs = docs.filter((doc) => relevantIds.has(doc.chunk.id));
  const matchedWeight = queryTermSet.reduce((sum, term) => {
    const found = relevantDocs.some((doc) => doc.termSet.has(term));
    return sum + (found ? idf(term) : 0);
  }, 0);

  const confidence =
    totalWeight > 0 && relevant.length > 0
      ? Math.min(100, Math.max(0, (matchedWeight / totalWeight) * 100))
      : 0;

  const guardrail = confidence < GUARDRAIL_THRESHOLD || relevant.length === 0;

  let actions: EcosystemAction[];
  if (guardrail) {
    actions = ['LibAnswers Ticket Handoff'];
  } else {
    const nextActions = new Set<EcosystemAction>();
    if (intents.includes('booking')) nextActions.add('LibCal Booking Widget');
    if (
      intents.includes('access') ||
      intents.includes('citation') ||
      intents.includes('interlibrary-loan') ||
      intents.includes('special-collections') ||
      nextActions.size === 0
    ) {
      nextActions.add('LibGuides Citation');
    }
    actions = Array.from(nextActions);
  }

  const primaryAction: EcosystemAction = guardrail
    ? 'LibAnswers Ticket Handoff'
    : actions.includes('LibCal Booking Widget')
      ? 'LibCal Booking Widget'
      : 'LibGuides Citation';

  const intentGuideIds = new Set(
    intents.flatMap((intent) => INTENT_GUIDES[intent] ?? []),
  );

  let selectedChunks = relevant.filter((item) => intentGuideIds.has(item.chunk.guideId));
  if (!selectedChunks.length) {
    selectedChunks = relevant.slice(0, 2);
  } else {
    for (const item of relevant) {
      if (selectedChunks.length >= 3) break;
      if (!selectedChunks.includes(item) && item.relativeScore >= 0.5) {
        selectedChunks.push(item);
      }
    }
  }

  const answerBlocks: AnswerBlock[] = [];
  const usedSentenceIds: string[] = [];

  if (!guardrail) {
    for (const item of selectedChunks) {
      const bookingChunk = intents.includes('booking') && item.chunk.guideId === '305';
      const illChunk = intents.includes('interlibrary-loan') && item.chunk.guideId === '412';
      const limit = bookingChunk || illChunk ? 3 : 2;
      const ranked = rankSentences(item.chunk, queryTokens, idf, limit);
      const chosen = ranked.length ? ranked : item.chunk.sentences.slice(0, 1).map((sentence, index) => ({
        id: sentence.id,
        text: sentence.text,
        index,
        score: 1,
      }));

      if (!chosen.length) continue;

      answerBlocks.push({
        guideId: item.chunk.guideId,
        guideTitle: item.chunk.title,
        text: chosen.map((sentence) => sentence.text).join(' '),
        sentenceIds: chosen.map((sentence) => sentence.id),
        score: item.score,
      });
      usedSentenceIds.push(...chosen.map((sentence) => sentence.id));
    }
  }

  const ticket = guardrail ? buildTicket(trimmedQuery, confidence, topChunks, intents) : null;
  const latencyMs = performance.now() - startTime;

  return {
    query: trimmedQuery,
    guardrail,
    confidence,
    latencyMs,
    intents,
    actions,
    primaryAction,
    topChunks,
    answerBlocks,
    usedSentenceIds,
    ticket,
    treatedTerms: queryTermSet,
  };
}

export { GUARDRAIL_THRESHOLD };
