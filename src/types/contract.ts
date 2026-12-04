export type RiskLevel = 'red' | 'yellow' | 'green';

export interface ContractWarning {
  id: string;
  level: RiskLevel;
  category: string;
  quote: string;
  legalBasis: string;
  explanation: string;
  negotiationQuestions: string[];
  sourcePage?: number;
}

export interface AnalysisResult {
  score: number;
  summary: string;
  warnings: ContractWarning[];
  safeClauses: ContractWarning[];
  insufficientBasis: ContractWarning[];
  isOfflineFallback?: boolean;
  modelUsed?: string;
}

export interface RedactionStroke {
  points: { x: number; y: number }[];
  lineWidth: number;
}

export interface ContractPageImage {
  id: string;
  name: string;
  originalDataUrl: string;
  redactedDataUrl: string;
  strokes: RedactionStroke[];
  width: number;
  height: number;
}

export interface RedactionStats {
  names: number;
  cccd: number;
  phones: number;
  bankAccounts: number;
  emails: number;
  total: number;
}

export interface AnonymizationResult {
  redactedText: string;
  stats: RedactionStats;
}

export type AppStep = 'brand' | 'compliance' | 'input' | 'results';

export type InputTab = 'images' | 'text' | 'demo';

export interface AnalyzedDocumentSource {
  mode: 'text' | 'images';
  text?: string;
  pages?: { pageNumber: number; dataUrl: string }[];
  title?: string;
}

export interface DemoSample {
  id: string;
  title: string;
  subtitle: string;
  focusTag: string;
  content: string;
}
