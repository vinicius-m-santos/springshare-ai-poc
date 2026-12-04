export interface SourceSentence {
  id: string;
  text: string;
}

export interface GuideChunk {
  id: string;
  guideId: string;
  title: string;
  category: string;
  description: string;
  text: string;
  sentences: SourceSentence[];
  isCustom?: boolean;
}

export type EcosystemAction =
  | 'LibGuides Citation'
  | 'LibCal Booking Widget'
  | 'LibAnswers Ticket Handoff';

export type Intent =
  | 'access'
  | 'booking'
  | 'citation'
  | 'interlibrary-loan'
  | 'special-collections';

export interface ScoredChunk {
  chunk: GuideChunk;
  score: number;
  matchedTerms: string[];
  relativeScore: number;
}

export interface AnswerBlock {
  guideId: string;
  guideTitle: string;
  text: string;
  sentenceIds: string[];
  score: number;
}

export interface EscalationTicket {
  ticket_id: string;
  source_system: 'SpringAI Lab / LibAnswers';
  queue: string;
  priority: 'Normal' | 'High';
  status: 'open' | 'queued';
  subject: string;
  patron_question: string;
  grounding_confidence: number;
  guardrail: {
    triggered: true;
    threshold: number;
    reason: string;
  };
  retrieval: {
    method: 'BM25 + intent classifier';
    top_chunk: string | null;
    top_score: number;
    matched_terms: string[];
  };
  suggested_librarian: string;
  recommended_action: string;
  created_at: string;
}

export interface AnalyzeResult {
  query: string;
  guardrail: boolean;
  confidence: number;
  latencyMs: number;
  intents: Intent[];
  actions: EcosystemAction[];
  primaryAction: EcosystemAction;
  topChunks: ScoredChunk[];
  answerBlocks: AnswerBlock[];
  usedSentenceIds: string[];
  ticket: EscalationTicket | null;
  treatedTerms: string[];
}

export interface SyllabusSample {
  id: string;
  courseCode: string;
  courseTitle: string;
  term: string;
  disciplineHint: string;
  text: string;
}

export interface CitationGuide {
  style: string;
  guideId: string;
  url: string;
  detected: boolean;
}

export interface DatabaseRecommendation {
  name: string;
  description: string;
  url: string;
  reason: string;
}

export interface LiaisonLibrarian {
  name: string;
  email: string;
  subject: string;
  initials: string;
}

export interface ResearchAssignment {
  title: string;
  detail: string;
}

export interface LibGuideDraft {
  courseCode: string;
  courseTitle: string;
  fullTitle: string;
  term: string;
  department: string;
  discipline: string;
  disciplineLabel: string;
  citation: CitationGuide;
  topics: string[];
  assignments: ResearchAssignment[];
  sourceRequirements: string[];
  databases: DatabaseRecommendation[];
  booleanStrings: string[];
  librarian: LiaisonLibrarian;
  summary: string;
  payload: Record<string, unknown>;
  parsedAt: string;
}
