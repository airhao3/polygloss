import { useState, useCallback } from 'react';
import { cloudflareAI } from '../services/cloudflare/aiService';
import { GrammarAnalysis, VocabularyAnalysis, TranslationResult, AnalysisResult } from '../types/analysis';
import { apiErrorHandler, globalErrorHandler } from '../services/utils/errorHandler';
import { cachedAPI, globalCache } from '../services/utils/cacheManager';

interface UseAIAnalysisReturn {
  // 状态
  analysisResult: AnalysisResult | null;
  loading: {
    grammar: boolean;
    vocabulary: boolean;
    translation: boolean;
  };
  error: string | null;

  // 方法
  analyzeText: (text: string, language?: string, targetLang?: string) => Promise<void>;
  analyzeGrammar: (text: string, language?: string) => Promise<void>;
  analyzeVocabulary: (text: string, language?: string) => Promise<void>;
  translateText: (text: string, sourceLang?: string, targetLang?: string) => Promise<void>;
  clearAnalysis: () => void;
  clearError: () => void;
}

export const useAIAnalysis = (): UseAIAnalysisReturn => {
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState({
    grammar: false,
    vocabulary: false,
    translation: false
  });
  const [error, setError] = useState<string | null>(null);

  /**
   * 完整的文本分析（语法+词汇+翻译）
   */
  const analyzeText = useCallback(async (
    text: string, 
    language: string = 'en', 
    targetLang: string = 'zh'
  ) => {
    try {
      setError(null);
      setLoading({
        grammar: true,
        vocabulary: true,
        translation: true
      });

      // 并行执行所有分析
      const [grammar, vocabulary, translation] = await Promise.allSettled([
        performGrammarAnalysis(text, language),
        performVocabularyAnalysis(text, language),
        performTranslation(text, language, targetLang)
      ]);

      // 处理结果
      const result: AnalysisResult = {};

      if (grammar.status === 'fulfilled') {
        result.grammar = grammar.value;
      } else {
        console.error('Grammar analysis failed:', grammar.reason);
      }

      if (vocabulary.status === 'fulfilled') {
        result.vocabulary = vocabulary.value;
      } else {
        console.error('Vocabulary analysis failed:', vocabulary.reason);
      }

      if (translation.status === 'fulfilled') {
        result.translation = translation.value;
      } else {
        console.error('Translation failed:', translation.reason);
      }

      setAnalysisResult(result);

      // 如果所有分析都失败了，显示错误
      if (Object.keys(result).length === 0) {
        throw new Error('All analysis operations failed');
      }

    } catch (err) {
      const errorMessage = globalErrorHandler.extractUserMessage || 'Analysis failed';
      setError(errorMessage);
      console.error('Text analysis error:', err);
    } finally {
      setLoading({
        grammar: false,
        vocabulary: false,
        translation: false
      });
    }
  }, []);

  /**
   * 单独的语法分析
   */
  const analyzeGrammar = useCallback(async (text: string, language: string = 'en') => {
    try {
      setLoading(prev => ({ ...prev, grammar: true }));
      setError(null);

      const grammar = await performGrammarAnalysis(text, language);
      
      setAnalysisResult(prev => ({
        ...prev,
        grammar
      }));

    } catch (err) {
      const errorMessage = globalErrorHandler.extractUserMessage || 'Grammar analysis failed';
      setError(errorMessage);
      console.error('Grammar analysis error:', err);
    } finally {
      setLoading(prev => ({ ...prev, grammar: false }));
    }
  }, []);

  /**
   * 单独的词汇分析
   */
  const analyzeVocabulary = useCallback(async (text: string, language: string = 'en') => {
    try {
      setLoading(prev => ({ ...prev, vocabulary: true }));
      setError(null);

      const vocabulary = await performVocabularyAnalysis(text, language);
      
      setAnalysisResult(prev => ({
        ...prev,
        vocabulary
      }));

    } catch (err) {
      const errorMessage = globalErrorHandler.extractUserMessage || 'Vocabulary analysis failed';
      setError(errorMessage);
      console.error('Vocabulary analysis error:', err);
    } finally {
      setLoading(prev => ({ ...prev, vocabulary: false }));
    }
  }, []);

  /**
   * 单独的翻译
   */
  const translateText = useCallback(async (
    text: string, 
    sourceLang: string = 'en', 
    targetLang: string = 'zh'
  ) => {
    try {
      setLoading(prev => ({ ...prev, translation: true }));
      setError(null);

      const translation = await performTranslation(text, sourceLang, targetLang);
      
      setAnalysisResult(prev => ({
        ...prev,
        translation
      }));

    } catch (err) {
      const errorMessage = globalErrorHandler.extractUserMessage || 'Translation failed';
      setError(errorMessage);
      console.error('Translation error:', err);
    } finally {
      setLoading(prev => ({ ...prev, translation: false }));
    }
  }, []);

  /**
   * 清除分析结果
   */
  const clearAnalysis = useCallback(() => {
    setAnalysisResult(null);
    setError(null);
  }, []);

  /**
   * 清除错误
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    analysisResult,
    loading,
    error,
    analyzeText,
    analyzeGrammar,
    analyzeVocabulary,
    translateText,
    clearAnalysis,
    clearError
  };
};

// 内部辅助函数

/**
 * 执行语法分析（带缓存）
 */
async function performGrammarAnalysis(text: string, language: string): Promise<GrammarAnalysis> {
  const cacheKey = globalCache.generateKey('grammar_analysis', { text, language });
  
  return cachedAPI.withCache(
    cacheKey,
    () => apiErrorHandler.withRetry(
      () => cloudflareAI.analyzeGrammar(text, language),
      'Grammar analysis'
    ),
    10 * 60 * 1000 // 10分钟缓存
  );
}

/**
 * 执行词汇分析（带缓存）
 */
async function performVocabularyAnalysis(text: string, language: string): Promise<VocabularyAnalysis> {
  const cacheKey = globalCache.generateKey('vocabulary_analysis', { text, language });
  
  return cachedAPI.withCache(
    cacheKey,
    () => apiErrorHandler.withRetry(
      () => cloudflareAI.analyzeVocabulary(text, language),
      'Vocabulary analysis'
    ),
    10 * 60 * 1000 // 10分钟缓存
  );
}

/**
 * 执行翻译（带缓存）
 */
async function performTranslation(
  text: string, 
  sourceLang: string, 
  targetLang: string
): Promise<TranslationResult> {
  const cacheKey = globalCache.generateKey('translation', { text, sourceLang, targetLang });
  
  return cachedAPI.withCache(
    cacheKey,
    () => apiErrorHandler.withRetry(
      () => cloudflareAI.translateText(text, sourceLang, targetLang),
      'Translation'
    ),
    30 * 60 * 1000 // 30分钟缓存
  );
}