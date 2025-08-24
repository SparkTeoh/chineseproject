import React, { useState, useEffect } from 'react';
import { useAudio } from '../../services/AudioManager';
import { useAppStore } from '../../store/useAppStore';
import FeedbackAnimation from '../common/FeedbackAnimation';

interface SimpleFlashcardGameProps {
  onExit: () => void;
}

// 简单的汉字数据
const characters = [
  { id: '1', char: '人', pinyin: 'rén', meaning: '人类' },
  { id: '2', char: '大', pinyin: 'dà', meaning: '大的' },
  { id: '3', char: '小', pinyin: 'xiǎo', meaning: '小的' },
  { id: '4', char: '水', pinyin: 'shuǐ', meaning: '水' },
  { id: '5', char: '火', pinyin: 'huǒ', meaning: '火' },
  { id: '6', char: '山', pinyin: 'shān', meaning: '山' },
  { id: '7', char: '天', pinyin: 'tiān', meaning: '天空' },
  { id: '8', char: '地', pinyin: 'dì', meaning: '地面' }
];

const SimpleFlashcardGame: React.FC<SimpleFlashcardGameProps> = ({ onExit }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [gameMode, setGameMode] = useState<'learn' | 'quiz'>('learn');
  const [score, setScore] = useState(0);
  const [quizOptions, setQuizOptions] = useState<typeof characters>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackType, setFeedbackType] = useState<'success' | 'error' | 'encouragement'>('success');
  
  // 使用音频管理器
  const { 
    speak, 
    playSuccessSound, 
    playErrorSound, 
    playClickSound, 
    playEncouragementSound, 
    playCompletionSound 
  } = useAudio();
  
  // 使用Zustand状态管理
  const { 
    addScore, 
    updateCharacterProgress, 
    startGame, 
    endGame, 
    updateGameScore 
  } = useAppStore();

  const currentCharacter = characters[currentIndex];

  // 处理退出游戏
  const handleExit = async () => {
    await playClickSound();
    const shouldExit = window.confirm('确定要退出游戏吗？当前进度将会保存。');
    if (shouldExit) {
      endGame(score); // 保存当前分数
      onExit();
    }
  };

  // 播放发音
  const playSound = async () => {
    try {
      await speak(currentCharacter.char);
    } catch (error) {
      console.error('播放发音失败:', error);
    }
  };

  // 开始测验
  const startQuiz = async () => {
    await playClickSound(); // 播放点击音效
    setGameMode('quiz');
    // 生成选项：正确答案 + 2个随机错误答案
    const wrongOptions = characters
      .filter(c => c.id !== currentCharacter.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 2);
    
    const options = [currentCharacter, ...wrongOptions]
      .sort(() => Math.random() - 0.5);
    
    setQuizOptions(options);
  };

  // 处理答案选择
  const handleAnswer = async (selectedChar: typeof currentCharacter) => {
    const startTime = Date.now();
    setSelectedAnswer(selectedChar.id);
    setShowResult(true);
    
    const isCorrect = selectedChar.id === currentCharacter.id;
    const timeSpent = Date.now() - startTime;
    
    if (isCorrect) {
      const points = 10;
      setScore(prev => prev + points);
      addScore(points); // 更新全局分数
      updateGameScore(score + points); // 更新游戏分数
      updateCharacterProgress(currentCharacter.id, true, timeSpent); // 更新学习进度
      await playSuccessSound(); // 播放成功音效
      
      // 显示反馈动画
      setFeedbackType('success');
      setShowFeedback(true);
      
      // 如果是第一次就答对，播放鼓励音效
      if (currentIndex === 0 || score % 50 === 0) {
        await playEncouragementSound();
        setFeedbackType('encouragement');
      }
      
      setTimeout(async () => {
        setShowFeedback(false);
        await nextCharacter();
      }, 2000);
    } else {
      updateCharacterProgress(currentCharacter.id, false, timeSpent); // 记录错误尝试
      await playErrorSound(); // 播放错误音效
      
      // 显示错误反馈动画
      setFeedbackType('error');
      setShowFeedback(true);
      
      setTimeout(() => {
        setShowFeedback(false);
        setSelectedAnswer(null);
        setShowResult(false);
      }, 2000);
    }
  };

  // 下一个字符
  const nextCharacter = async () => {
    if (currentIndex < characters.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setGameMode('learn');
      setSelectedAnswer(null);
      setShowResult(false);
      setQuizOptions([]);
    } else {
      // 游戏结束
      const finalScore = score + (selectedAnswer === currentCharacter.id ? 10 : 0);
      endGame(finalScore); // 结束游戏并保存分数
      await playCompletionSound(); // 播放完成音效
      setTimeout(() => {
        alert(`游戏完成！最终得分：${finalScore}`);
        onExit();
      }, 500);
    }
  };

  // 初始化游戏
  useEffect(() => {
    startGame('flashcard'); // 开始游戏
    
    return () => {
      endGame(score); // 组件卸载时结束游戏
    };
  }, []);

  // 自动播放发音
  useEffect(() => {
    if (gameMode === 'learn') {
      const timer = setTimeout(playSound, 500);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, gameMode]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-purple-500 to-pink-400 p-4">
      <div className="max-w-2xl mx-auto">
        {/* 头部 */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={handleExit}
            className="bg-white bg-opacity-20 text-white px-6 py-3 rounded-xl hover:bg-opacity-30 transition-all flex items-center space-x-2 min-h-[50px] touch-manipulation active:scale-95"
          >
            <span>←</span>
            <span>退出</span>
          </button>
          
          <div className="text-center">
            <div className="text-white text-lg font-bold">
              字卡学习 {currentIndex + 1}/{characters.length}
            </div>
            <div className="text-white opacity-80 text-sm">
              得分: {score}
            </div>
          </div>
          
          <div className="w-16"></div> {/* 占位符 */}
        </div>

        {/* 进度条 */}
        <div className="bg-white bg-opacity-20 rounded-full h-2 mb-8">
          <div
            className="bg-white rounded-full h-full transition-all duration-500"
            style={{ width: `${((currentIndex + 1) / characters.length) * 100}%` }}
          />
        </div>

        {/* 游戏内容 */}
        <div className="bg-white rounded-3xl p-8 text-center">
          {gameMode === 'learn' ? (
            // 学习模式
            <div>
              <div className="mb-8">
                <div 
                  className="text-8xl font-bold text-blue-600 mb-4 cursor-pointer hover:scale-110 transition-transform"
                  onClick={playSound}
                >
                  {currentCharacter.char}
                </div>
                
                <div className="space-y-3">
                  <div className="text-2xl text-gray-700 font-bold">
                    {currentCharacter.pinyin}
                  </div>
                  <div className="text-lg text-gray-600">
                    {currentCharacter.meaning}
                  </div>
                </div>
              </div>

              <div className="flex gap-4 justify-center">
                <button
                  className="bg-blue-500 text-white px-8 py-4 rounded-xl hover:bg-blue-600 transition-all text-lg font-bold min-h-[60px] min-w-[140px] touch-manipulation"
                  onClick={async () => {
                    await playClickSound();
                    await playSound();
                  }}
                >
                  🔊 再听一遍
                </button>
                
                <button
                  className="bg-green-500 text-white px-8 py-4 rounded-xl hover:bg-green-600 transition-all text-lg font-bold min-h-[60px] min-w-[140px] touch-manipulation"
                  onClick={startQuiz}
                >
                  🎯 开始测验
                </button>
              </div>
            </div>
          ) : (
            // 测验模式
            <div>
              <div className="mb-8">
                <div className="text-2xl text-gray-800 mb-6">
                  🎧 听音识字
                </div>
                
                <button
                  className="w-32 h-32 bg-green-500 rounded-full text-white text-5xl mb-6 hover:bg-green-600 transition-all hover:scale-110 touch-manipulation shadow-lg active:scale-95"
                  onClick={async () => {
                    await playClickSound();
                    await playSound();
                  }}
                >
                  🔊
                </button>
                
                <p className="text-gray-600 mb-8">
                  点击播放按钮听发音，然后选择正确的汉字
                </p>
              </div>

              {/* 选项 */}
              <div className="grid grid-cols-3 gap-6 max-w-lg mx-auto">
                {quizOptions.map((option) => (
                  <button
                    key={option.id}
                    className={`
                      w-24 h-24 rounded-2xl text-4xl font-bold transition-all duration-300 touch-manipulation shadow-lg active:scale-95
                      ${selectedAnswer === option.id 
                        ? selectedAnswer === currentCharacter.id
                          ? 'bg-green-500 text-white' 
                          : 'bg-red-500 text-white'
                        : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                      }
                      ${selectedAnswer && selectedAnswer !== option.id ? 'opacity-50' : ''}
                    `}
                    onClick={() => handleAnswer(option)}
                    disabled={selectedAnswer !== null}
                  >
                    {option.char}
                  </button>
                ))}
              </div>

              {/* 结果反馈 */}
              {showResult && (
                <div className={`mt-6 p-4 rounded-2xl ${
                  selectedAnswer === currentCharacter.id
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  <div className="text-2xl mb-2">
                    {selectedAnswer === currentCharacter.id ? '🎉 太棒了！' : '😅 再试试看'}
                  </div>
                  <div>
                    正确答案是 "{currentCharacter.char}" ({currentCharacter.meaning})
                  </div>
                  {selectedAnswer === currentCharacter.id && (
                    <div className="text-sm mt-1">+10 分</div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 提示信息 */}
        <div className="mt-6 text-center text-white text-sm opacity-80">
          💡 提示：先学习汉字的读音和含义，然后通过测验巩固记忆
        </div>

        {/* 反馈动画 */}
        <FeedbackAnimation 
          show={showFeedback}
          type={feedbackType}
          onComplete={() => setShowFeedback(false)}
        />
      </div>
    </div>
  );
};

export default SimpleFlashcardGame;