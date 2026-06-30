export interface DocumentChunk {
  chunk_id: string;
  text: string;
  source: string;
  page: number;
  source_short: string;
}

export interface UploadedDocument {
  id: string;
  name: string;
  size: number;
  chunkCount: number;
  uploadedAt: string;
  status: 'processing' | 'ready' | 'error';
  error?: string;
}

export interface GroundingChunk {
  uri: string;
  title: string;
}

export interface MessageEvaluation {
  faithfulness: number; // 0-100
  contextRecall: number; // 0-100
  answerRelevancy: number; // 0-100
  overallScore: number; // 0-100
  judgeExplanation: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  language: 'auto' | 'english' | 'swahili';
  routingMode: 'LOCAL_LIBRARY' | 'WEB_FALLBACK' | 'HYBRID';
  retrievalConfidence: number; // 0-100
  citations: {
    text: string;
    source: string;
    page: number;
  }[];
  groundingSources: GroundingChunk[];
  evaluation?: MessageEvaluation;
}

export interface SystemStatus {
  totalDocuments: number;
  totalChunks: number;
  geminiModel: string;
  apiKeyStatus: 'active' | 'missing';
}
