import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAudio } from '../../services/AudioManager';
import { useGameMechanics } from '../../services/GameMechanics';
import { useAppStore } from '../../store/useAppStore';
import { useGemini } from '../../services/GeminiService';
import { sampleCharacters, sampleWords } from '../../data/sampleData';

interface StoryCreatorProps {
  onComplete?: (score: number) => void;
  onExit?: () => void;
}

interface StoryElement {
  id: string;
  type: 'character' | 'word' | 'punctuation';
  content: string;
  meaning?: string;
}

interface StoryTemplate {
  id: string;
  title: string;
  theme: string;
  structure: string[];
  suggestedWords: string[];
}

const StoryCreator: React.FC<StoryCreatorProps> = ({ onComplete, onExit }) => {
  const { playSuccessSound, playCharacterAudio } = useAudio();
  const { awardPoints } = useGameMechanics();
  const { updateLearningStreak } = useAppStore();
  const { generateStory, checkStoryCoherence, isLoading } = useGemini();
  
  const [selectedTemplate, setSelectedTemplate] = useState<StoryTemplate | null>(null);
  const [storyElements, setStoryElements] = useState<StoryElement[]>([]);
  const [availableWords, setAvailableWords] = useState<string[]>([]);
  const [currentStory, setCurrentStory] = useState<string>('');
  const [score, setScore] = useState(0);
  const [storyFeedback, setStoryFeedback] = useState<any>(null);
  const [isCheckingStory, setIsCheckingStory] = useState(false);
  const [savedStories, setSavedStories] = useState<string[]>([]);
  const [showTemplates, setShowTemplates] = useState(true);

  // 故事模板
  const storyTemplates: StoryTemplate[] = [
    {
      id: 'animal_adventure',
      title: '小动物的冒险',
      theme: '动物',
      structure: ['主角', '地点', '遇到', '行动', '结果'],
      suggestedWords: ['小猫', '小狗', '大山', '水', '跑', '玩']
    },
    {
      id: 'family_day',
      title: '家庭生活',
      theme: '家庭',
      structure: ['人物', '时间', '地点', '活动', '感受'],
      suggestedWords: ['大人', '小人', '家', '吃', '开心']
    },
    {
      id: 'nature_story',
      title: '自然故事',
      theme: '自然',
      structure: ['时间', '场景', '天气', '发生', '变化'],
      suggestedWords: ['太阳', '山', '水', '风', '美丽']
    },
    {
      id: 'daily_life',
      title: '日常生活',
      theme: '生活',
      structure: ['早上', '活动', '地点', '遇见', '晚上'],
      suggestedWords: ['起床', '吃饭', '学习', '朋友', '睡觉']
    }
  ];

  // 标点符号选项
  const punctuationOptions = ['。', '，', '！', '？', '：'];

  // 选择模板
  const selectTemplate = useCallback((template: StoryTemplate) => {
    setSelectedTemplate(template);
    setShowTemplates(false);
    
    // 基于模板设置可用词语
    const templateWords = template.suggestedWords;
    const allWords = sampleWords.map(w => w.word);
    const availableWordList = [...templateWords, ...allWords].slice(0, 12);
    setAvailableWords([...new Set(availableWordList)]);
    
    // 初始化故事元素
    setStoryElements([]);
    setCurrentStory('');
  }, []);

  // 添加元素到故事
  const addElementToStory = useCallback((content: string, type: 'character' | 'word' | 'punctuation', meaning?: string) => {
    const newElement: StoryElement = {
      id: `element_${Date.now()}_${Math.random()}`,
      type,
      content,
      meaning
    };
    
    setStoryElements(prev => [...prev, newElement]);
    setCurrentStory(prev => prev + content);
    
    // 播放音效
    if (type !== 'punctuation') {
      playSuccessSound();
    }
  }, [playSuccessSound]);

  // 移除故事元素
  const removeElement = useCallback((elementId: string) => {
    setStoryElements(prev => {
      const newElements = prev.filter(el => el.id !== elementId);
      const newStory = newElements.map(el => el.content).join('');
      setCurrentStory(newStory);
      return newElements;
    });
  }, []);

  // 清空故事
  const clearStory = useCallback(() => {
    setStoryElements([]);
    setCurrentStory('');
    setStoryFeedback(null);
  }, []);

  // 朗读故事
  const readStory = useCallback(() => {
    if (!currentStory.trim()) return;
    
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(currentStory);
      utterance.lang = 'zh-CN';
      utterance.rate = 0.8;
      window.speechSynthesis.speak(utterance);
    }
  }, [currentStory]);

  // 检查故事质量
  const checkStory = useCallback(async () => {
    if (!currentStory.trim() || currentStory.length < 6) {
      setStoryFeedback({
        isCoherent: false,
        suggestions: ['故事太短了，再添加一些词语吧！'],
        score: 0
      });
      return;
    }
    
    setIsCheckingStory(true);
    
    try {
      const feedback = await checkStoryCoherence(currentStory);
      setStoryFeedback(feedback);
      
      // 根据评分给予奖励
      if (feedback.score >= 7) {
        const points = Math.floor(feedback.score * 5) + storyElements.length * 2;
        awardPoints(points, `创作了优秀的故事："${currentStory.slice(0, 10)}..."`);
        setScore(prev => prev + points);
        await playSuccessSound();
      }
      
    } catch (error) {
      // AI检查失败时的简单评分
      const simpleScore = Math.min(currentStory.length / 2, 10);
      setStoryFeedback({
        isCoherent: simpleScore >= 5,
        suggestions: simpleScore >= 5 ? ['不错的故事！'] : ['再添加一些内容让故事更完整'],
        score: simpleScore
      });
      
      if (simpleScore >= 5) {
        const points = Math.floor(simpleScore * 3) + storyElements.length;
        awardPoints(points, '完成故事创作');
        setScore(prev => prev + points);
        await playSuccessSound();
      }
    }
    
    setIsCheckingStory(false);
  }, [currentStory, storyElements, checkStoryCoherence, awardPoints, playSuccessSound]);

  // 保存故事
  const saveStory = useCallback(() => {
    if (!currentStory.trim()) return;
    
    setSavedStories(prev => {
      const updated = [currentStory, ...prev.slice(0, 4)]; // 最多保存5个故事
      localStorage.setItem('savedStories', JSON.stringify(updated));
      return updated;
    });
    
    playSuccessSound();
  }, [currentStory, playSuccessSound]);

  // 生成AI故事建议
  const generateAIStory = useCallback(async () => {
    if (!selectedTemplate) return;
    
    try {
      const usedWords = storyElements.map(el => el.content).filter(content => content.length > 0);
      const aiStory = await generateStory(usedWords, selectedTemplate.theme);
      
      // 显示AI建议，但不直接替换用户的创作
      setStoryFeedback({
        isCoherent: true,
        suggestions: [`AI建议：${aiStory}`],
        score: 8
      });
      
    } catch (error) {
      setStoryFeedback({
        isCoherent: true,
        suggestions: ['继续添加词语，让故事更丰富！'],
        score: 6
      });
    }
  }, [selectedTemplate, storyElements, generateStory]);

  // 加载保存的故事
  useEffect(() => {
    const saved = localStorage.getItem('savedStories');
    if (saved) {
      try {
        setSavedStories(JSON.parse(saved));
      } catch (error) {
        console.log('加载故事失败');
      }
    }
  }, []);

  if (showTemplates) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-400 via-purple-500 to-pink-500 p-4">
        <div className="max-w-4xl mx-auto">
          {/* 头部 */}
          <div className="flex justify-between items-center mb-8">
            <button onClick={onExit} className="btn-secondary text-sm">
              ← 退出
            </button>
            <h1 className="text-3xl font-bold text-white text-center">
              ✨ 我的故事创作
            </h1>
            <div></div>
          </div>

          {/* 模板选择 */}
          <div className="card bg-white rounded-3xl p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
              选择故事主题
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {storyTemplates.map((template) => (
                <motion.div
                  key={template.id}
                  className="card clickable bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-transparent hover:border-purple-300"
                  onClick={() => selectTemplate(template)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <div className="text-4xl mb-3 text-center">
                    {template.id === 'animal_adventure' && '🐱'}
                    {template.id === 'family_day' && '👨‍👩‍👧‍👦'}
                    {template.id === 'nature_story' && '🌳'}
                    {template.id === 'daily_life' && '🏠'}
                  </div>
                  <h3 className="text-lg font-bold text-gray-800 mb-2 text-center">
                    {template.title}
                  </h3>
                  <p className="text-gray-600 text-sm text-center mb-3">
                    主题：{template.theme}
                  </p>
                  <div className="text-xs text-gray-500">
                    <div className="mb-2">故事结构：</div>
                    <div className="flex flex-wrap gap-1">
                      {template.structure.map((part, index) => (
                        <span key={index} className="bg-blue-100 text-blue-700 px-2 py-1 rounded">
                          {part}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* 已保存的故事 */}
            {savedStories.length > 0 && (
              <div className="mt-8">
                <h3 className="text-lg font-bold text-gray-800 mb-4">我的作品集</h3>
                <div className="space-y-2">
                  {savedStories.slice(0, 3).map((story, index) => (
                    <div key={index} className="bg-gray-50 rounded-lg p-3 text-sm">
                      <span className="text-gray-700">{story.slice(0, 30)}...</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-400 via-purple-500 to-pink-500 p-4">
      <div className="max-w-6xl mx-auto">
        {/* 游戏头部 */}
        <div className="flex justify-between items-center mb-6">
          <button onClick={() => setShowTemplates(true)} className="btn-secondary text-sm">
            ← 返回主题
          </button>
          
          <div className="text-center">
            <div className="text-white text-lg font-bold">
              📚 {selectedTemplate?.title}
            </div>
            <div className="text-white opacity-80 text-sm">
              得分: {score}
            </div>
          </div>
          
          <button onClick={onExit} className="btn-secondary text-sm">
            完成 →
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 故事编辑区 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 故事预览 */}
            <div className="card bg-white rounded-3xl p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-800">我的故事</h3>
                <div className="flex gap-2">
                  <motion.button
                    className="text-sm px-3 py-1 bg-blue-500 text-white rounded-lg"
                    onClick={readStory}
                    disabled={!currentStory.trim()}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    🔊 朗读
                  </motion.button>
                  <motion.button
                    className="text-sm px-3 py-1 bg-green-500 text-white rounded-lg"
                    onClick={saveStory}
                    disabled={!currentStory.trim()}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    💾 保存
                  </motion.button>
                  <motion.button
                    className="text-sm px-3 py-1 bg-red-500 text-white rounded-lg"
                    onClick={clearStory}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    🗑️ 清空
                  </motion.button>
                </div>
              </div>
              
              {/* 故事内容显示 */}
              <div className="min-h-[200px] p-4 bg-gray-50 rounded-xl">
                {storyElements.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {storyElements.map((element) => (
                      <motion.span
                        key={element.id}
                        className={`
                          inline-block px-2 py-1 rounded cursor-pointer
                          ${element.type === 'character' ? 'bg-blue-100 text-blue-800' :
                            element.type === 'word' ? 'bg-green-100 text-green-800' :
                            'bg-gray-100 text-gray-600'
                          }
                        `}
                        onClick={() => removeElement(element.id)}
                        whileHover={{ scale: 1.1 }}
                        title={`点击删除 - ${element.meaning || element.content}`}
                      >
                        {element.content}
                      </motion.span>
                    ))}
                  </div>
                ) : (
                  <div className="text-gray-400 text-center py-16">
                    点击右侧的词语来创作你的故事...
                  </div>
                )}
              </div>
              
              {/* 故事长度和操作 */}
              <div className="flex justify-between items-center mt-4 pt-4 border-t">
                <div className="text-sm text-gray-600">
                  故事长度: {currentStory.length} 字
                </div>
                <div className="flex gap-2">
                  <motion.button
                    className="btn-secondary text-sm"
                    onClick={generateAIStory}
                    disabled={isLoading || storyElements.length === 0}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    🤖 AI建议
                  </motion.button>
                  <motion.button
                    className="btn-primary text-sm"
                    onClick={checkStory}
                    disabled={isCheckingStory || currentStory.length < 3}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {isCheckingStory ? '检查中...' : '✅ 检查故事'}
                  </motion.button>
                </div>
              </div>
            </div>

            {/* 故事反馈 */}
            <AnimatePresence>
              {storyFeedback && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className={`card rounded-2xl p-4 ${
                    storyFeedback.score >= 7 
                      ? 'bg-green-100 border-green-300' 
                      : storyFeedback.score >= 5
                      ? 'bg-yellow-100 border-yellow-300'
                      : 'bg-blue-100 border-blue-300'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div className="text-2xl">
                      {storyFeedback.score >= 7 ? '🌟' : storyFeedback.score >= 5 ? '👍' : '💡'}
                    </div>
                    <div>
                      <h4 className={`font-bold mb-2 ${
                        storyFeedback.score >= 7 ? 'text-green-800' : 
                        storyFeedback.score >= 5 ? 'text-yellow-800' : 'text-blue-800'
                      }`}>
                        故事评价 ({storyFeedback.score}/10)
                      </h4>
                      <div className="space-y-1">
                        {storyFeedback.suggestions.map((suggestion: string, index: number) => (
                          <p key={index} className="text-sm text-gray-700">
                            • {suggestion}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 词语选择区 */}
          <div className="space-y-6">
            {/* 推荐词语 */}
            <div className="card bg-white rounded-3xl p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">📖 推荐词语</h3>
              <div className="space-y-3">
                {availableWords.map((word) => (
                  <motion.button
                    key={word}
                    className="w-full p-3 bg-blue-50 border border-blue-200 rounded-xl text-left hover:bg-blue-100"
                    onClick={() => addElementToStory(word, 'word', sampleWords.find(w => w.word === word)?.meaning)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="font-bold text-blue-800">{word}</div>
                    <div className="text-xs text-blue-600">
                      {sampleWords.find(w => w.word === word)?.meaning || '词语'}
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* 单个汉字 */}
            <div className="card bg-white rounded-3xl p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">📝 汉字</h3>
              <div className="grid grid-cols-3 gap-2">
                {sampleCharacters.slice(0, 9).map((char) => (
                  <motion.button
                    key={char.id}
                    className="w-full aspect-square bg-green-50 border border-green-200 rounded-xl flex items-center justify-center text-xl font-bold text-green-800 hover:bg-green-100"
                    onClick={() => addElementToStory(char.char, 'character', char.meaning)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {char.char}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* 标点符号 */}
            <div className="card bg-white rounded-3xl p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">✏️ 标点符号</h3>
              <div className="grid grid-cols-5 gap-2">
                {punctuationOptions.map((punct) => (
                  <motion.button
                    key={punct}
                    className="aspect-square bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-center text-lg font-bold text-gray-800 hover:bg-gray-100"
                    onClick={() => addElementToStory(punct, 'punctuation')}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {punct}
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoryCreator;