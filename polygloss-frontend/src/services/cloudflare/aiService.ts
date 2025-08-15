import axios from 'axios';
import { apiConfig } from '../../config/api';
import { GrammarAnalysis, VocabularyAnalysis, TranslationResult } from '../../types/analysis';

export class CloudflareAIService {
  private baseURL: string;
  private accountId: string;
  private apiToken: string;
  constructor() {
    this.accountId = apiConfig.cloudflare.accountId;
    this.apiToken = apiConfig.cloudflare.apiToken;
    this.baseURL = `${apiConfig.cloudflare.aiBaseURL}/${this.accountId}/ai/run`;
  }

  /**
   * 分析文本语法
   */
  async analyzeGrammar(text: string, language: string = 'en'): Promise<GrammarAnalysis> {
    try {
      const prompt = this.buildGrammarPrompt(text, language);
      
      const response = await axios.post(
        `${this.baseURL}/@cf/meta/llama-2-7b-chat-int8`,
        {
          messages: [
            {
              role: 'system',
              content: 'You are a professional language teacher. Analyze the grammar of the given text in detail and return a JSON response.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 2048,
          temperature: 0.1
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return this.parseGrammarResult(response.data.result.response, text, language);
    } catch (error) {
      console.error('Grammar analysis error:', error);
      throw new Error('Failed to analyze grammar');
    }
  }

  /**
   * 分析词汇
   */
  async analyzeVocabulary(text: string, language: string = 'en'): Promise<VocabularyAnalysis> {
    try {
      const prompt = this.buildVocabularyPrompt(text, language);
      
      const response = await axios.post(
        `${this.baseURL}/@cf/meta/llama-2-7b-chat-int8`,
        {
          messages: [
            {
              role: 'system',
              content: 'You are a vocabulary expert. Analyze words and provide detailed explanations for language learners. Return a JSON response.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 3072,
          temperature: 0.1
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return this.parseVocabularyResult(response.data.result.response, text, language);
    } catch (error) {
      console.error('Vocabulary analysis error:', error);
      throw new Error('Failed to analyze vocabulary');
    }
  }

  /**
   * 翻译文本
   */
  async translateText(
    text: string, 
    sourceLang: string = 'en', 
    targetLang: string = 'zh'
  ): Promise<TranslationResult> {
    try {
      // 使用 Cloudflare 的翻译模型
      const response = await axios.post(
        `${this.baseURL}/@cf/meta/m2m100-1.2b`,
        {
          text: text,
          source_lang: sourceLang,
          target_lang: targetLang
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const translatedText = response.data.result.translated_text;
      
      // 获取翻译解释
      const explanation = await this.getTranslationExplanation(text, translatedText, sourceLang, targetLang);

      return {
        originalText: text,
        translatedText: translatedText,
        sourceLang: sourceLang,
        targetLang: targetLang,
        confidence: 0.85, // 模拟置信度
        explanation: explanation
      };
    } catch (error) {
      console.error('Translation error:', error);
      throw new Error('Failed to translate text');
    }
  }

  /**
   * 获取翻译解释
   */
  private async getTranslationExplanation(
    original: string,
    translated: string,
    sourceLang: string,
    targetLang: string
  ): Promise<string> {
    try {
      const prompt = `
Explain the translation from ${sourceLang} to ${targetLang}:
Original: "${original}"
Translation: "${translated}"

Provide a brief explanation of:
1. Key translation choices
2. Cultural context if relevant
3. Grammar notes for learners

Keep it concise and educational (max 200 words).
      `;

      const response = await axios.post(
        `${this.baseURL}/@cf/meta/llama-2-7b-chat-int8`,
        {
          messages: [
            {
              role: 'system',
              content: 'You are a translation expert helping language learners understand translations.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 512,
          temperature: 0.2
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data.result.response;
    } catch (error) {
      console.error('Translation explanation error:', error);
      return ''; // 如果解释失败，返回空字符串
    }
  }

  /**
   * 构建语法分析提示词
   */
  private buildGrammarPrompt(text: string, language: string): string {
    return `
Please analyze the grammar of this ${language} sentence: "${text}"

Provide analysis in this JSON format:
{
  "parts": [
    {
      "word": "word",
      "partOfSpeech": "noun/verb/adjective/etc",
      "role": "subject/predicate/object/etc",
      "explanation": "detailed explanation"
    }
  ],
  "complexity": "beginner/intermediate/advanced",
  "suggestions": ["learning tip 1", "learning tip 2"]
}

Focus on helping language learners understand the sentence structure.
Make sure to return valid JSON only.
    `;
  }

  /**
   * 构建词汇分析提示词
   */
  private buildVocabularyPrompt(text: string, language: string): string {
    return `
Analyze the vocabulary in this ${language} text: "${text}"

For each significant word, provide analysis in this JSON format:
{
  "words": [
    {
      "word": "example",
      "definition": "clear definition",
      "pronunciation": "phonetic notation if applicable",
      "difficulty": "basic/intermediate/advanced",
      "examples": ["example sentence 1", "example sentence 2"],
      "synonyms": ["synonym1", "synonym2"]
    }
  ],
  "keyWords": ["most important words for learning"],
  "difficultyDistribution": {
    "basic": 60,
    "intermediate": 30,
    "advanced": 10
  }
}

Focus on words that would be valuable for language learners.
Make sure to return valid JSON only.
    `;
  }

  /**
   * 解析语法分析结果
   */
  private parseGrammarResult(aiResponse: string, text: string, language: string): GrammarAnalysis {
    try {
      // 尝试提取JSON部分
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      const jsonStr = jsonMatch ? jsonMatch[0] : aiResponse;
      
      const parsed = JSON.parse(jsonStr);
      
      return {
        sentence: text,
        language: language,
        parts: parsed.parts?.map((part: any, index: number) => ({
          ...part,
          position: this.findWordPosition(text, part.word, index)
        })) || [],
        complexity: parsed.complexity || 'intermediate',
        suggestions: parsed.suggestions || []
      };
    } catch (error) {
      console.error('Error parsing grammar result:', error);
      // 返回基础的分析结果
      return {
        sentence: text,
        language: language,
        parts: [],
        complexity: 'intermediate',
        suggestions: ['Try breaking down the sentence into smaller parts.']
      };
    }
  }

  /**
   * 解析词汇分析结果
   */
  private parseVocabularyResult(aiResponse: string, text: string, language: string): VocabularyAnalysis {
    try {
      // 尝试提取JSON部分
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      const jsonStr = jsonMatch ? jsonMatch[0] : aiResponse;
      
      const parsed = JSON.parse(jsonStr);
      
      return {
        text: text,
        language: language,
        words: parsed.words || [],
        keyWords: parsed.keyWords || [],
        difficultyDistribution: parsed.difficultyDistribution || {
          basic: 50,
          intermediate: 30,
          advanced: 20
        }
      };
    } catch (error) {
      console.error('Error parsing vocabulary result:', error);
      // 返回基础的词汇分析结果
      return {
        text: text,
        language: language,
        words: [],
        keyWords: [],
        difficultyDistribution: {
          basic: 50,
          intermediate: 30,
          advanced: 20
        }
      };
    }
  }

  /**
   * 查找单词在文本中的位置
   */
  private findWordPosition(text: string, word: string, fallbackIndex: number): [number, number] {
    const lowerText = text.toLowerCase();
    const lowerWord = word.toLowerCase();
    const index = lowerText.indexOf(lowerWord);
    
    if (index !== -1) {
      return [index, index + word.length];
    }
    
    // 如果找不到精确匹配，返回估计位置
    const words = text.split(/\s+/);
    const wordIndex = Math.min(fallbackIndex, words.length - 1);
    const beforeWords = words.slice(0, wordIndex).join(' ');
    const start = beforeWords.length + (wordIndex > 0 ? 1 : 0);
    
    return [start, start + word.length];
  }
}

// 创建单例实例
export const cloudflareAI = new CloudflareAIService();