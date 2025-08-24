import { GoogleGenerativeAI } from '@google/generative-ai';

// 定义缓存接口
interface CacheEntry {
  data: any;
  timestamp: number;
  expiresIn: number;
}

// 初始化Google Generative AI
const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

export class GeminiService {
  private model;
  private cache = new Map<string, CacheEntry>();
  private readonly defaultCacheTime = 30 * 60 * 1000; // 30分钟缓存
  private readonly maxRetries = 3;
  private readonly retryDelay = 1000; // 1秒
  
  constructor() {
    this.model = genAI.getGenerativeModel({ model: "gemini-pro" });
  }

  // 生成缓存键
  private getCacheKey(method: string, params: any): string {
    return `${method}_${JSON.stringify(params)}`;
  }

  // 检查缓存是否有效
  private isValidCache(entry: CacheEntry): boolean {
    return Date.now() - entry.timestamp < entry.expiresIn;
  }

  // 从缓存获取数据
  private getFromCache(key: string): any | null {
    const entry = this.cache.get(key);
    if (entry && this.isValidCache(entry)) {
      return entry.data;
    }
    if (entry) {
      this.cache.delete(key);
    }
    return null;
  }

  // 存储到缓存
  private setCache(key: string, data: any, customCacheTime?: number): void {
    const cacheTime = customCacheTime || this.defaultCacheTime;
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      expiresIn: cacheTime
    });
  }

  // 重试机制
  private async retryRequest<T>(
    operation: () => Promise<T>, 
    retries: number = this.maxRetries
  ): Promise<T> {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        return await operation();
      } catch (error: any) {
        console.warn(`Attempt ${attempt} failed:`, error.message);
        
        if (attempt === retries) {
          throw new Error(`操作失败，已重试${retries}次: ${error.message}`);
        }
        
        const delay = this.retryDelay * Math.pow(2, attempt - 1);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    throw new Error('重试次数已用尽');
  }

  // 为儿童生成中文学习内容
  async generateLearningContent(topic: string, difficulty: number = 1): Promise<string> {
    const cacheKey = this.getCacheKey('learningContent', { topic, difficulty });
    
    // 检查缓存
    const cached = this.getFromCache(cacheKey);
    if (cached) {
      console.log('从缓存获取学习内容:', topic);
      return cached;
    }

    try {
      const result = await this.retryRequest(async () => {
        const prompt = `
          请为6-7岁的中国儿童生成关于"${topic}"的中文学习内容。
          难度等级：${difficulty}/5
          要求：
          1. 使用简单易懂的汉字和词语
          2. 内容要有趣、生动
          3. 适合儿童的认知水平
          4. 包含简单的例句
          5. 字数控制在50字以内
          6. 内容必须积极向上，适合儿童
        `;

        const result = await this.model.generateContent(prompt);
        const response = await result.response;
        return response.text();
      });

      // 缓存结果
      this.setCache(cacheKey, result);
      return result;
    } catch (error: any) {
      console.error('生成学习内容失败:', error);
      
      // 提供降级内容
      const fallbackContent = this.getFallbackLearningContent(topic, difficulty);
      console.log('使用降级内容:', fallbackContent);
      return fallbackContent;
    }
  }

  // 降级学习内容
  private getFallbackLearningContent(topic: string, difficulty: number): string {
    const fallbackMap: { [key: string]: string } = {
      '动物': '小猫很可爱，它有四条腿和长尾巴。小狗是人类的好朋友，会看家护院。',
      '家庭': '爸爸妈妈很爱我，我们是幸福的一家人。爷爷奶奶住在大房子里。',
      '数字': '一二三四五，我们来数数。十个手指头，帮我们计算。',
      '颜色': '红色像苹果，绿色像青草。蓝色像天空，黄色像太阳。',
      '水果': '苹果红红的很甜，香蕉黄黄的很香。橙子圆圆的很酸甜。'
    };
    
    return fallbackMap[topic] || `关于${topic}的学习内容：这是一个有趣的话题，让我们一起学习吧！`;
  }

  // 生成故事内容
  async generateStory(characters: string[], theme: string = '日常生活'): Promise<string> {
    try {
      const charactersText = characters.join('、');
      const prompt = `
        请用这些汉字创作一个适合6-7岁儿童的简短故事：${charactersText}
        主题：${theme}
        要求：
        1. 故事要简单有趣
        2. 尽可能多地使用提供的汉字
        3. 句子要短，易于理解
        4. 字数控制在100字以内
        5. 要有教育意义
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('生成故事失败:', error);
      throw new Error('AI故事生成失败');
    }
  }

  // 检查故事连贯性
  async checkStoryCoherence(story: string): Promise<{
    isCoherent: boolean;
    suggestions: string[];
    score: number;
  }> {
    try {
      const prompt = `
        请评估这个儿童故事的连贯性和合理性：
        "${story}"
        
        请从以下方面评估：
        1. 故事是否连贯
        2. 语法是否正确
        3. 是否适合6-7岁儿童
        4. 给出0-10分的评分
        5. 提供改进建议（如果需要）
        
        请以JSON格式回答：
        {
          "isCoherent": true/false,
          "suggestions": ["建议1", "建议2"],
          "score": 数字评分
        }
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      try {
        return JSON.parse(text);
      } catch {
        // 如果JSON解析失败，返回默认值
        return {
          isCoherent: true,
          suggestions: [],
          score: 7
        };
      }
    } catch (error) {
      console.error('检查故事连贯性失败:', error);
      return {
        isCoherent: true,
        suggestions: ['AI检查服务暂时不可用'],
        score: 5
      };
    }
  }

  // 生成填空题
  async generateFillBlankQuestion(words: string[], difficulty: number = 1): Promise<{
    sentence: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  }> {
    try {
      const wordsText = words.join('、');
      const prompt = `
        使用这些词语创建一道适合6-7岁儿童的填空题：${wordsText}
        难度等级：${difficulty}/5
        
        要求：
        1. 创建一个包含空格的句子
        2. 提供3个选项（包括正确答案）
        3. 句子要简单有趣
        4. 提供简单的解释
        
        请以JSON格式回答：
        {
          "sentence": "包含（）的句子",
          "options": ["选项1", "选项2", "选项3"],
          "correctAnswer": "正确答案",
          "explanation": "简单解释"
        }
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      try {
        return JSON.parse(text);
      } catch {
        // 如果JSON解析失败，返回默认题目
        const randomWord = words[Math.floor(Math.random() * words.length)];
        return {
          sentence: `小朋友喜欢（）。`,
          options: [randomWord, '苹果', '玩具'],
          correctAnswer: randomWord,
          explanation: `${randomWord}是正确答案。`
        };
      }
    } catch (error) {
      console.error('生成填空题失败:', error);
      const randomWord = words[0] || '游戏';
      return {
        sentence: `小朋友喜欢（）。`,
        options: [randomWord, '苹果', '玩具'],
        correctAnswer: randomWord,
        explanation: `${randomWord}是正确答案。`
      };
    }
  }

  // 评估发音质量（基于文本分析）
  async evaluatePronunciation(targetText: string, spokenText: string): Promise<{
    score: number;
    feedback: string;
    suggestions: string[];
  }> {
    try {
      const prompt = `
        评估儿童的中文发音质量：
        目标文本："${targetText}"
        实际发音（转换为文字）："${spokenText}"
        
        请从以下方面评估：
        1. 准确度（0-10分）
        2. 给出鼓励性的反馈
        3. 提供改进建议
        
        请以JSON格式回答：
        {
          "score": 数字评分,
          "feedback": "鼓励性反馈",
          "suggestions": ["建议1", "建议2"]
        }
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      try {
        return JSON.parse(text);
      } catch {
        return {
          score: 8,
          feedback: '发音很棒！继续努力！',
          suggestions: ['多练习几遍', '注意声调']
        };
      }
    } catch (error) {
      console.error('评估发音失败:', error);
      return {
        score: 8,
        feedback: '发音很棒！继续努力！',
        suggestions: ['多练习几遍', '注意声调']
      };
    }
  }

  // 生成个性化学习建议
  async generateLearningRecommendations(userProgress: any): Promise<string[]> {
    try {
      const prompt = `
        基于儿童的学习进度数据，生成个性化学习建议：
        - 总分：${userProgress.totalScore}
        - 当前等级：${userProgress.currentLevel}
        - 学习连续天数：${userProgress.learningStreak}
        - 已掌握汉字数量：${Object.keys(userProgress.characterProgress || {}).length}
        
        请生成3-5个简短的学习建议，要鼓励性和具体指导性。
        以JSON数组格式返回：["建议1", "建议2", "建议3"]
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      try {
        return JSON.parse(text);
      } catch {
        return [
          '继续保持学习的好习惯！',
          '多练习已学过的汉字',
          '尝试用学过的字组词',
          '每天坚持学习15分钟'
        ];
      }
    } catch (error) {
      console.error('生成学习建议失败:', error);
      return [
        '继续保持学习的好习惯！',
        '多练习已学过的汉字',
        '尝试用学过的字组词',
        '每天坚持学习15分钟'
      ];
    }
  }

  // 检查API状态
  async checkAPIStatus(): Promise<{ status: boolean; error?: string; responseTime?: number }> {
    const startTime = Date.now();
    
    try {
      await this.retryRequest(async () => {
        const result = await this.model.generateContent('测试连接');
        await result.response;
      }, 1); // 只尝试一次，不重试
      
      const responseTime = Date.now() - startTime;
      console.log(`Gemini API连接成功，响应时间: ${responseTime}ms`);
      
      return { 
        status: true, 
        responseTime 
      };
    } catch (error: any) {
      console.error('Gemini API连接失败:', error);
      return { 
        status: false, 
        error: error.message || '连接失败',
        responseTime: Date.now() - startTime
      };
    }
  }

  // 清理缓存
  clearCache(): void {
    this.cache.clear();
    console.log('Gemini Service缓存已清理');
  }

  // 获取缓存统计
  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }
}

// 创建全局服务实例
export const geminiService = new GeminiService();

// React Hook for Gemini service
import { useState, useCallback, useEffect } from 'react';

export const useGemini = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiStatus, setApiStatus] = useState<{ status: boolean; error?: string; responseTime?: number } | null>(null);

  // 组件挂载时检查API状态
  useEffect(() => {
    const checkInitialStatus = async () => {
      try {
        const status = await geminiService.checkAPIStatus();
        setApiStatus(status);
      } catch (error) {
        console.warn('初始API状态检查失败:', error);
      }
    };
    
    checkInitialStatus();
  }, []);

  // 检查API状态
  const checkApiStatus = useCallback(async () => {
    const status = await geminiService.checkAPIStatus();
    setApiStatus(status);
    return status;
  }, []);

  const generateContent = useCallback(async (topic: string, difficulty: number = 1) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const content = await geminiService.generateLearningContent(topic, difficulty);
      return content;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '生成内容失败';
      setError(errorMessage);
      console.warn('内容生成失败，将使用降级方案:', errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const generateStory = useCallback(async (characters: string[], theme: string = '日常生活') => {
    setIsLoading(true);
    setError(null);
    
    try {
      const story = await geminiService.generateStory(characters, theme);
      return story;
    } catch (err) {
      setError(err instanceof Error ? err.message : '生成故事失败');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const checkStoryCoherence = useCallback(async (story: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await geminiService.checkStoryCoherence(story);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : '检查故事失败');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const generateFillBlank = useCallback(async (words: string[], difficulty: number = 1) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const question = await geminiService.generateFillBlankQuestion(words, difficulty);
      return question;
    } catch (err) {
      setError(err instanceof Error ? err.message : '生成填空题失败');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    generateContent,
    generateStory,
    checkStoryCoherence,
    generateFillBlank,
    checkApiStatus,
    isLoading,
    error,
    apiStatus,
    geminiService
  };
};