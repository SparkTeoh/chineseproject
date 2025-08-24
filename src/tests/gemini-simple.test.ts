import { describe, it, expect, vi, beforeEach } from 'vitest';

// 模拟Google Generative AI模块
vi.mock('@google/generative-ai', () => {
  const mockGenerateContent = vi.fn();
  const mockGetGenerativeModel = vi.fn(() => ({
    generateContent: mockGenerateContent
  }));
  const mockGoogleGenerativeAI = vi.fn(() => ({
    getGenerativeModel: mockGetGenerativeModel
  }));

  return {
    GoogleGenerativeAI: mockGoogleGenerativeAI,
    __mockGenerateContent: mockGenerateContent,
    __mockGetGenerativeModel: mockGetGenerativeModel,
    __mockGoogleGenerativeAI: mockGoogleGenerativeAI
  };
});

// 模拟环境变量
vi.stubEnv('VITE_GEMINI_API_KEY', 'test-api-key');

// 导入要测试的服务
import { GeminiService } from '../services/GeminiService';

describe('GeminiService - 简化测试', () => {
  let geminiService: GeminiService;
  let mockGenerateContent: any;

  beforeEach(async () => {
    vi.clearAllMocks();
    
    // 获取mock函数
    const mockModule = await import('@google/generative-ai');
    mockGenerateContent = (mockModule as any).__mockGenerateContent;
    
    // 设置默认的mock行为
    mockGenerateContent.mockResolvedValue({
      response: {
        text: () => Promise.resolve('测试生成的内容')
      }
    });
    
    geminiService = new GeminiService();
  });

  describe('基础功能', () => {
    it('应该正确初始化服务', () => {
      expect(geminiService).toBeInstanceOf(GeminiService);
    });

    it('应该生成学习内容', async () => {
      const result = await geminiService.generateLearningContent('动物', 1);
      expect(result).toBe('测试生成的内容');
      expect(mockGenerateContent).toHaveBeenCalled();
    });

    it('应该在API失败时返回降级内容', async () => {
      mockGenerateContent.mockRejectedValue(new Error('API错误'));
      
      const result = await geminiService.generateLearningContent('动物', 1);
      
      expect(result).toContain('小猫很可爱');
    });

    it('应该生成故事', async () => {
      const result = await geminiService.generateStory(['人', '水'], '日常生活');
      expect(result).toBe('测试生成的内容');
      expect(mockGenerateContent).toHaveBeenCalled();
    });

    it('应该在故事生成失败时抛出错误', async () => {
      mockGenerateContent.mockRejectedValue(new Error('API错误'));
      
      await expect(
        geminiService.generateStory(['人'], '日常生活')
      ).rejects.toThrow('AI故事生成失败');
    });
  });

  describe('返回默认值的功能', () => {
    it('checkStoryCoherence 应该在API失败时返回默认值', async () => {
      mockGenerateContent.mockRejectedValue(new Error('API错误'));
      
      const result = await geminiService.checkStoryCoherence('故事内容');
      
      expect(result.isCoherent).toBe(true);
      expect(result.score).toBe(5);
      expect(result.suggestions).toContain('AI检查服务暂时不可用');
    });

    it('generateFillBlankQuestion 应该在API失败时返回默认题目', async () => {
      mockGenerateContent.mockRejectedValue(new Error('API错误'));
      
      const result = await geminiService.generateFillBlankQuestion(['苹果'], 1);
      
      expect(result.sentence).toContain('（）');
      expect(result.correctAnswer).toBe('苹果');
      expect(result.options).toContain('苹果');
    });

    it('evaluatePronunciation 应该在API失败时返回默认值', async () => {
      mockGenerateContent.mockRejectedValue(new Error('API错误'));
      
      const result = await geminiService.evaluatePronunciation('人', '人');
      
      expect(result.score).toBe(8);
      expect(result.feedback).toBe('发音很棒！继续努力！');
      expect(Array.isArray(result.suggestions)).toBe(true);
    });

    it('generateLearningRecommendations 应该在API失败时返回默认建议', async () => {
      mockGenerateContent.mockRejectedValue(new Error('API错误'));
      
      const result = await geminiService.generateLearningRecommendations({
        totalScore: 100,
        currentLevel: 2,
        learningStreak: 5,
        characterProgress: { '人': true, '水': true }
      });
      
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(4);
      expect(result).toContain('继续保持学习的好习惯！');
    });
  });

  describe('API状态检查', () => {
    it('应该检查API状态成功', async () => {
      const result = await geminiService.checkAPIStatus();
      
      expect(result.status).toBe(true);
      expect(result.responseTime).toBeGreaterThanOrEqual(0);
    });

    it('应该在API失败时返回错误状态', async () => {
      mockGenerateContent.mockRejectedValue(new Error('连接失败'));
      
      const result = await geminiService.checkAPIStatus();
      
      expect(result.status).toBe(false);
      expect(result.error).toContain('连接失败');
    });
  });

  describe('缓存管理', () => {
    it('应该使用缓存机制', async () => {
      const topic = '动物';
      const difficulty = 1;
      
      // 第一次调用
      await geminiService.generateLearningContent(topic, difficulty);
      // 第二次调用应该使用缓存
      await geminiService.generateLearningContent(topic, difficulty);
      
      // 应该只调用一次API
      expect(mockGenerateContent).toHaveBeenCalledTimes(1);
    });

    it('应该清理缓存', () => {
      geminiService.clearCache();
      const stats = geminiService.getCacheStats();
      expect(stats.size).toBe(0);
      expect(stats.keys).toEqual([]);
    });

    it('应该获取缓存统计', async () => {
      await geminiService.generateLearningContent('测试', 1);
      const stats = geminiService.getCacheStats();
      
      expect(stats.size).toBeGreaterThan(0);
      expect(stats.keys.length).toBeGreaterThan(0);
    });
  });
});