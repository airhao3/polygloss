export interface GrammarPart {
  word: string;
  partOfSpeech: string;
  role: string;
  explanation: string;
  position: [number, number];
}

export interface GrammarAnalysis {
  sentence: string;
  language: string;
  parts: GrammarPart[];
  complexity: 'beginner' | 'intermediate' | 'advanced';
  suggestions?: string[];
}

export interface WordAnalysis {
  word: string;
  definition: string;
  pronunciation?: string;
  etymology?: string;
  difficulty: 'basic' | 'intermediate' | 'advanced';
  examples: string[];
  synonyms: string[];
  collocations: string[];
}

export interface VocabularyAnalysis {
  text: string;
  language: string;
  words: WordAnalysis[];
  keyWords: string[];
  difficultyDistribution: {
    basic: number;
    intermediate: number;
    advanced: number;
  };
}

export interface TranslationResult {
  originalText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  confidence: number;
  alternatives?: string[];
  explanation?: string;
}

export interface AnalysisResult {
  grammar?: GrammarAnalysis;
  vocabulary?: VocabularyAnalysis;
  translation?: TranslationResult;
}