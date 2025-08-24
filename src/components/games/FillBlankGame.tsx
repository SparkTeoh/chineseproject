import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAudio } from '../../services/AudioManager';
import { useGameMechanics } from '../../services/GameMechanics';
import { useAppStore } from '../../store/useAppStore';
import { useGemini } from '../../services/GeminiService';
import { sampleWords } from '../../data/sampleData';

interface FillBlankGameProps {
  onComplete?: (score: number) => void;
  onExit?: () => void;
}

interface BlankQuestion {
  id: string;
  sentence: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  imageDescription: string;
  context: string;
}

const FillBlankGame: React.FC<FillBlankGameProps> = ({ onComplete, onExit }) => {
  const { playSuccessSound, playErrorSound, playCharacterAudio } = useAudio();
  const { awardPoints, calculateAnswerReward } = useGameMechanics();
  const { updateWordProgress } = useAppStore();
  const { generateFillBlank, isLoading } = useGemini();
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState<BlankQuestion[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());
  const [showExplanation, setShowExplanation] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(true);

  const currentQuestion = questions[currentQuestionIndex];
  const totalQuestions = questions.length;

  // 预定义的填空题（作为后备）
  const fallbackQuestions: BlankQuestion[] = [
    {
      id: 'q1',
      sentence: '小朋友喜欢吃（）。',
      options: ['苹果', '石头', '书本'],
      correctAnswer: '苹果',
      explanation: '小朋友通常喜欢吃水果，苹果是健康美味的选择。',
      imageDescription: '一个红苹果',
      context: '饮食健康'
    },
    {
      id: 'q2',
      sentence: '小猫会用（）抓老鼠。',
      options: ['手', '爪子', '嘴巴'],
      correctAnswer: '爪子',
      explanation: '猫有尖锐的爪子，这是它们抓老鼠的主要工具。',
      imageDescription: '一只小猫的爪子',
      context: '动物特征'
    },
    {
      id: 'q3',
      sentence: '太阳从（）边升起。',
      options: ['东', '西', '南'],
      correctAnswer: '东',
      explanation: '太阳每天早上从东边升起，这是自然规律。',
      imageDescription: '太阳从山后升起',
      context: '自然现象'
    },
    {
      id: 'q4',
      sentence: '小鸟用（）在天空中飞翔。',
      options: ['翅膀', '腿', '尾巴'],
      correctAnswer: '翅膀',
      explanation: '鸟类有翅膀，这让它们能够在天空中自由飞翔。',
      imageDescription: '展开翅膀的小鸟',
      context: '动物能力'
    },
    {
      id: 'q5',
      sentence: '下雨的时候要打（）。',
      options: ['伞', '球', '鼓'],
      correctAnswer: '伞',
      explanation: '下雨时用雨伞可以避免被雨水淋湿。',
      imageDescription: '彩色的雨伞',
      context: '日常用品'
    }
  ];

  // 生成AI填空题
  const generateQuestions = useCallback(async () => {
    setIsGeneratingQuestions(true);
    const generatedQuestions: BlankQuestion[] = [];
    
    try {
      // 为前几个词语生成AI题目
      const wordsToUse = sampleWords.slice(0, 3);
      
      for (const word of wordsToUse) {
        try {
          const aiQuestion = await generateFillBlank([word.word], 1);
          generatedQuestions.push({
            id: `ai_${word.id}`,
            sentence: aiQuestion.sentence,
            options: aiQuestion.options,
            correctAnswer: aiQuestion.correctAnswer,
            explanation: aiQuestion.explanation,
            imageDescription: `与"${word.meaning}"相关的图片`,
            context: word.category
          });
        } catch (error) {
          console.log('AI生成失败，使用预设题目');
        }
      }
      
      // 合并AI生成的题目和预设题目
      const allQuestions = [...generatedQuestions, ...fallbackQuestions];
      setQuestions(allQuestions.slice(0, 8)); // 最多8道题
      
    } catch (error) {
      console.log('使用预设题目');
      setQuestions(fallbackQuestions);
    }
    
    setIsGeneratingQuestions(false);
  }, [generateFillBlank]);

  // 初始化题目
  useEffect(() => {
    generateQuestions();
  }, [generateQuestions]);

  // 播放句子朗读
  const readSentence = useCallback(async () => {
    if (!currentQuestion) return;
    
    // 构建完整句子（将空白填入正确答案用于朗读）
    const fullSentence = currentQuestion.sentence.replace('（）', currentQuestion.correctAnswer);
    
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(fullSentence);
      utterance.lang = 'zh-CN';
      utterance.rate = 0.7;
      window.speechSynthesis.speak(utterance);
    }
  }, [currentQuestion]);

  // 处理选项选择
  const handleOptionSelect = useCallback(async (option: string) => {
    if (selectedOption !== null) return;
    
    setSelectedOption(option);
    setAttempts(prev => prev + 1);
    
    const timeSpent = (Date.now() - startTime) / 1000;
    const correct = option === currentQuestion.correctAnswer;
    setIsCorrect(correct);

    if (correct) {
      await playSuccessSound();
      const points = calculateAnswerReward(true, attempts + 1, timeSpent) + 8;
      awardPoints(points, `正确完成填空：${currentQuestion.sentence}`);
      setScore(prev => prev + points);
      
      // 这里可以更新相关词语的学习进度
      // updateWordProgress(relatedWordId, true, timeSpent);
      
      setTimeout(() => {
        setShowExplanation(true);
      }, 1000);
      
      setTimeout(() => {
        nextQuestion();
      }, 3000);
      
    } else {
      await playErrorSound();
      
      setTimeout(() => {
        setSelectedOption(null);
        setIsCorrect(null);
        setStartTime(Date.now());
      }, 1500);
    }
  }, [selectedOption, currentQuestion, startTime, attempts, playSuccessSound, playErrorSound, calculateAnswerReward, awardPoints]);

  // 下一题
  const nextQuestion = useCallback(() => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setCompletedCount(prev => prev + 1);
      setSelectedOption(null);
      setIsCorrect(null);
      setShowExplanation(false);
      setAttempts(0);
      setStartTime(Date.now());
    } else {
      onComplete?.(score);
    }
  }, [currentQuestionIndex, totalQuestions, score, onComplete]);

  if (isGeneratingQuestions) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 flex items-center justify-center">
        <div className="card bg-white rounded-3xl p-8 text-center">
          <div className="text-4xl mb-4">🤖</div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">AI正在生成题目...</h3>
          <p className="text-gray-600">请稍等，马上就好！</p>
          <div className="mt-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 flex items-center justify-center">
        <div className="card bg-white rounded-3xl p-8 text-center">
          <div className="text-4xl mb-4">😅</div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">题目加载失败</h3>
          <p className="text-gray-600 mb-4">请重试或退出游戏</p>
          <button onClick={onExit} className="btn-primary">
            退出游戏
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 p-4">
      <div className="max-w-4xl mx-auto">
        {/* 游戏头部 */}
        <div className="flex justify-between items-center mb-6">
          <button onClick={onExit} className="btn-secondary text-sm">
            ← 退出
          </button>
          
          <div className="text-center">
            <div className="text-white text-lg font-bold">
              趣味填空 {currentQuestionIndex + 1}/{totalQuestions}
            </div>
            <div className="text-white opacity-80 text-sm">
              主题: {currentQuestion.context}
            </div>
            <div className="text-white opacity-80 text-sm">
              得分: {score}
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-white text-sm">已完成: {completedCount}</div>
          </div>
        </div>

        {/* 进度条 */}
        <div className="bg-white bg-opacity-20 rounded-full h-2 mb-8">
          <motion.div
            className="bg-white rounded-full h-full"
            initial={{ width: 0 }}
            animate={{ width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>

        {/* 主要内容区 */}
        <div className="card bg-white rounded-3xl p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestionIndex}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              transition={{ duration: 0.5 }}
            >
              {/* 情境图片 */}
              <div className="text-center mb-8">
                <div className="w-48 h-48 mx-auto bg-gradient-to-br from-blue-100 to-purple-100 rounded-3xl flex items-center justify-center text-6xl mb-4">
                  🖼️
                </div>
                <p className="text-gray-600 text-sm">
                  情境: {currentQuestion.imageDescription}
                </p>
              </div>

              {/* 句子展示 */}
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-800 mb-6">
                  📝 选择正确的词语填空
                </h3>
                
                <div className="mb-6">
                  <div className="text-3xl font-bold text-gray-800 leading-relaxed mb-4">
                    {currentQuestion.sentence.split('（）').map((part, index) => (
                      <span key={index}>
                        {part}
                        {index < currentQuestion.sentence.split('（）').length - 1 && (
                          <span className={`
                            inline-block w-20 h-12 mx-2 border-2 border-dashed rounded-lg
                            flex items-center justify-center text-2xl font-bold
                            ${selectedOption 
                              ? isCorrect 
                                ? 'bg-green-100 border-green-300 text-green-700'
                                : 'bg-red-100 border-red-300 text-red-700'
                              : 'border-gray-300 bg-gray-50'
                            }
                          `}>
                            {selectedOption || '?'}
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                  
                  <motion.button
                    className="px-4 py-2 bg-blue-500 text-white rounded-xl text-sm"
                    onClick={readSentence}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    🔊 朗读句子
                  </motion.button>
                </div>

                {/* 选项 */}
                <div className="grid grid-cols-3 gap-4 max-w-md mx-auto mb-6">
                  {currentQuestion.options.map((option) => (
                    <motion.button
                      key={option}
                      className={`
                        p-4 rounded-2xl text-xl font-bold transition-all duration-300
                        ${selectedOption === option 
                          ? isCorrect 
                            ? 'bg-green-500 text-white shadow-lg' 
                            : 'bg-red-500 text-white shadow-lg'
                          : selectedOption 
                            ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                            : 'bg-blue-100 text-blue-800 hover:bg-blue-200 shadow-md'
                        }
                      `}
                      onClick={() => handleOptionSelect(option)}
                      disabled={selectedOption !== null}
                      whileHover={{ scale: selectedOption === null ? 1.05 : 1 }}
                      whileTap={{ scale: selectedOption === null ? 0.95 : 1 }}
                      animate={
                        selectedOption === option && isCorrect
                          ? { scale: [1, 1.2, 1] }
                          : selectedOption === option && isCorrect === false
                          ? { x: [-10, 10, -10, 10, 0] }
                          : {}
                      }
                    >
                      {option}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* 反馈信息 */}
              <AnimatePresence>
                {isCorrect !== null && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className={`p-6 rounded-2xl ${
                      isCorrect 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    <div className="text-center">
                      <div className="text-4xl mb-3">
                        {isCorrect ? '🎉' : '😅'}
                      </div>
                      <div className="text-xl font-bold mb-2">
                        {isCorrect ? '太棒了！' : '再想想看'}
                      </div>
                      {isCorrect ? (
                        <div>
                          <div className="mb-2">
                            正确答案是：<span className="font-bold">"{currentQuestion.correctAnswer}"</span>
                          </div>
                          {showExplanation && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="text-sm bg-white bg-opacity-50 rounded-lg p-3 mt-3"
                            >
                              💡 {currentQuestion.explanation}
                            </motion.div>
                          )}
                        </div>
                      ) : (
                        <div>
                          仔细想想这个情境下应该选择哪个词语
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 提示信息 */}
        <div className="mt-6 text-center text-white text-sm opacity-80">
          💡 提示：仔细观察图片情境，理解句子意思，选择最合适的词语
        </div>
      </div>
    </div>
  );
};

export default FillBlankGame;