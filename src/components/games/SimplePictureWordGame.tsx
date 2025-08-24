import React, { useState, useEffect } from 'react';
import { useAudio } from '../../services/AudioManager';
import { useAppStore } from '../../store/useAppStore';

interface SimplePictureWordGameProps {
  onExit: () => void;
}

// 简单的词语数据（使用emoji作为图片）
const words = [
  { id: '1', word: '苹果', pinyin: 'píng guǒ', meaning: '一种水果', emoji: '🍎' },
  { id: '2', word: '小猫', pinyin: 'xiǎo māo', meaning: '可爱的动物', emoji: '🐱' },
  { id: '3', word: '太阳', pinyin: 'tài yáng', meaning: '发光的恒星', emoji: '☀️' },
  { id: '4', word: '房子', pinyin: 'fáng zi', meaning: '居住的地方', emoji: '🏠' },
  { id: '5', word: '汽车', pinyin: 'qì chē', meaning: '交通工具', emoji: '🚗' },
  { id: '6', word: '花朵', pinyin: 'huā duǒ', meaning: '美丽的植物', emoji: '🌸' }
];

const SimplePictureWordGame: React.FC<SimplePictureWordGameProps> = ({ onExit }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [gameMode, setGameMode] = useState<'picture_match' | 'word_compose'>('picture_match');
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [matchOptions, setMatchOptions] = useState<typeof words>([]);
  const [draggedChars, setDraggedChars] = useState<string[]>([]);
  const [availableChars, setAvailableChars] = useState<string[]>([]);
  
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
    updateWordProgress, 
    startGame, 
    endGame, 
    updateGameScore 
  } = useAppStore();

  const currentWord = words[currentIndex];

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
      await speak(currentWord.word);
    } catch (error) {
      console.error('播放发音失败:', error);
    }
  };

  // 生成图片匹配选项
  const generateMatchOptions = () => {
    const wrongOptions = words
      .filter(w => w.id !== currentWord.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 2);
    
    const options = [currentWord, ...wrongOptions]
      .sort(() => Math.random() - 0.5);
    
    setMatchOptions(options);
  };

  // 生成拖拽字符
  const generateDragChars = () => {
    const wordChars = currentWord.word.split('');
    const otherChars = ['的', '是', '在', '有', '我', '你', '他'];
    const extraChars = otherChars
      .filter(c => !wordChars.includes(c))
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    
    const allChars = [...wordChars, ...extraChars]
      .sort(() => Math.random() - 0.5);
    
    setAvailableChars(allChars);
    setDraggedChars(new Array(wordChars.length).fill(''));
  };

  // 处理图片匹配
  const handleMatchSelect = async (selected: typeof currentWord) => {
    const startTime = Date.now();
    setSelectedAnswer(selected.id);
    setShowResult(true);
    
    const isCorrect = selected.id === currentWord.id;
    const timeSpent = Date.now() - startTime;
    
    if (isCorrect) {
      const points = 15;
      setScore(prev => prev + points);
      addScore(points);
      updateGameScore(score + points);
      updateWordProgress(currentWord.id, true, timeSpent);
      await playSuccessSound();
      
      // 特殊成就音效
      if (score + points >= 100) {
        await playEncouragementSound();
      }
      
      setTimeout(async () => {
        await nextRound();
      }, 2000);
    } else {
      updateWordProgress(currentWord.id, false, timeSpent);
      await playErrorSound();
      setTimeout(() => {
        setSelectedAnswer(null);
        setShowResult(false);
      }, 2000);
    }
  };

  // 处理字符拖拽
  const handleCharDrop = (char: string, position: number) => {
    const newDraggedChars = [...draggedChars];
    newDraggedChars[position] = char;
    setDraggedChars(newDraggedChars);
    
    setAvailableChars(prev => prev.filter(c => c !== char));
  };

  // 处理字符移除
  const handleCharRemove = (position: number) => {
    const removedChar = draggedChars[position];
    if (removedChar) {
      setAvailableChars(prev => [...prev, removedChar]);
      const newDraggedChars = [...draggedChars];
      newDraggedChars[position] = '';
      setDraggedChars(newDraggedChars);
    }
  };

  // 检查拖拽答案
  const checkDragAnswer = async () => {
    const startTime = Date.now();
    const composed = draggedChars.join('');
    setShowResult(true);
    
    const isCorrect = composed === currentWord.word;
    const timeSpent = Date.now() - startTime;
    
    if (isCorrect) {
      const points = 20;
      setScore(prev => prev + points);
      addScore(points);
      updateGameScore(score + points);
      updateWordProgress(currentWord.id, true, timeSpent);
      await playSuccessSound();
      setTimeout(async () => {
        await nextRound();
      }, 2000);
    } else {
      updateWordProgress(currentWord.id, false, timeSpent);
      await playErrorSound();
      setTimeout(() => {
        setShowResult(false);
      }, 2000);
    }
  };

  // 下一轮
  const nextRound = async () => {
    if (currentIndex < words.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setGameMode(prev => prev === 'picture_match' ? 'word_compose' : 'picture_match');
      setSelectedAnswer(null);
      setShowResult(false);
    } else {
      // 游戏结束
      endGame(score);
      await playCompletionSound(); // 播放完成音效
      setTimeout(() => {
        alert(`游戏完成！最终得分：${score}`);
        onExit();
      }, 500);
    }
  };

  // 初始化游戏
  useEffect(() => {
    startGame('picture-word'); // 开始游戏
    
    return () => {
      endGame(score); // 组件卸载时结束游戏
    };
  }, []);

  // 初始化游戏模式
  useEffect(() => {
    if (gameMode === 'picture_match') {
      generateMatchOptions();
    } else {
      generateDragChars();
    }
  }, [currentIndex, gameMode]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-400 via-blue-500 to-purple-600 p-4">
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
              看图识词 {currentIndex + 1}/{words.length}
            </div>
            <div className="text-white opacity-80 text-sm">
              模式: {gameMode === 'picture_match' ? '图片匹配' : '拖拽组字'}
            </div>
            <div className="text-white opacity-80 text-sm">
              得分: {score}
            </div>
          </div>
          
          <div className="w-16"></div>
        </div>

        {/* 进度条 */}
        <div className="bg-white bg-opacity-20 rounded-full h-2 mb-8">
          <div
            className="bg-white rounded-full h-full transition-all duration-500"
            style={{ width: `${((currentIndex + 1) / words.length) * 100}%` }}
          />
        </div>

        {/* 游戏内容 */}
        <div className="bg-white rounded-3xl p-8">
          {gameMode === 'picture_match' ? (
            // 图片匹配模式
            <div className="text-center">
              <h3 className="text-2xl font-bold text-gray-800 mb-6">
                🖼️ 看图选词
              </h3>
              
              {/* 图片区域 */}
              <div className="mb-6">
                <div className="w-48 h-48 mx-auto bg-gradient-to-br from-blue-100 to-purple-100 rounded-3xl flex items-center justify-center text-8xl mb-4">
                  {currentWord.emoji}
                </div>
                <p className="text-gray-600 mb-2">
                  这是什么？
                </p>
                <button
                  className="px-6 py-3 bg-blue-500 text-white rounded-xl text-lg hover:bg-blue-600 transition-all min-h-[50px] touch-manipulation active:scale-95"
                  onClick={async () => {
                    await playClickSound();
                    await playSound();
                  }}
                >
                  🔊 听发音
                </button>
              </div>

              {/* 选项 */}
              <div className="grid grid-cols-1 gap-4 max-w-md mx-auto">
                {matchOptions.map((option) => (
                  <button
                    key={option.id}
                    className={`
                      p-6 rounded-2xl text-2xl font-bold transition-all duration-300 min-h-[70px] touch-manipulation shadow-lg active:scale-95
                      ${selectedAnswer === option.id 
                        ? selectedAnswer === currentWord.id
                          ? 'bg-green-500 text-white' 
                          : 'bg-red-500 text-white'
                        : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                      }
                      ${selectedAnswer && selectedAnswer !== option.id ? 'opacity-50' : ''}
                    `}
                    onClick={async () => {
                      await playClickSound();
                      await handleMatchSelect(option);
                    }}
                    disabled={selectedAnswer !== null}
                  >
                    {option.word}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            // 拖拽组字模式
            <div className="text-center">
              <h3 className="text-2xl font-bold text-gray-800 mb-6">
                🧩 拖拽组字
              </h3>
              
              <div className="mb-6">
                <div className="w-32 h-32 mx-auto bg-gradient-to-br from-yellow-100 to-orange-100 rounded-3xl flex items-center justify-center text-6xl mb-4">
                  {currentWord.emoji}
                </div>
                <p className="text-gray-600 mb-4">
                  拖动汉字组成词语: <span className="font-bold">{currentWord.meaning}</span>
                </p>
                <button
                  className="px-4 py-2 bg-purple-500 text-white rounded-xl text-sm hover:bg-purple-600 transition-all"
                  onClick={async () => {
                    await playClickSound();
                    await playSound();
                  }}
                >
                  🔊 听目标发音
                </button>
              </div>

              {/* 组字区域 */}
              <div className="mb-6">
                <div className="flex justify-center gap-2 mb-4">
                  {draggedChars.map((char, index) => (
                    <div
                      key={index}
                      className={`
                        w-20 h-20 border-2 border-dashed border-gray-300 rounded-xl 
                        flex items-center justify-center text-3xl font-bold cursor-pointer touch-manipulation
                        ${char ? 'bg-blue-100 border-blue-300 active:scale-95' : 'bg-gray-50'}
                      `}
                      onClick={() => char && handleCharRemove(index)}
                    >
                      {char || '?'}
                    </div>
                  ))}
                </div>
                
                <div className="text-lg font-bold text-gray-700 mb-4">
                  {draggedChars.join('') || '请选择汉字'}
                </div>

                {/* 检查按钮 */}
                {draggedChars.every(char => char) && (
                  <button
                    className="bg-green-500 text-white px-6 py-3 rounded-xl hover:bg-green-600 transition-all"
                    onClick={async () => {
                      await playClickSound();
                      await checkDragAnswer();
                    }}
                  >
                    ✅ 检查答案
                  </button>
                )}
              </div>

              {/* 可用字符 */}
              <div className="mb-6">
                <h4 className="text-lg font-bold text-gray-700 mb-4">可用汉字:</h4>
                <div className="flex flex-wrap justify-center gap-3">
                  {availableChars.map((char, index) => (
                    <button
                      key={`${char}-${index}`}
                      className="w-16 h-16 bg-yellow-100 border-2 border-yellow-300 rounded-xl text-2xl font-bold text-gray-800 hover:bg-yellow-200 transition-all touch-manipulation active:scale-95 min-h-[64px]"
                      onClick={() => {
                        const emptyIndex = draggedChars.findIndex(c => !c);
                        if (emptyIndex !== -1) {
                          handleCharDrop(char, emptyIndex);
                        }
                      }}
                    >
                      {char}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 结果反馈 */}
          {showResult && (
            <div className={`mt-6 p-4 rounded-2xl text-center ${
              (gameMode === 'picture_match' && selectedAnswer === currentWord.id) ||
              (gameMode === 'word_compose' && draggedChars.join('') === currentWord.word)
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              <div className="text-3xl mb-2">
                {((gameMode === 'picture_match' && selectedAnswer === currentWord.id) ||
                  (gameMode === 'word_compose' && draggedChars.join('') === currentWord.word))
                  ? '🎉 太棒了！' : '😅 再试试看'}
              </div>
              <div className="text-lg">
                正确答案是 "{currentWord.word}" ({currentWord.meaning})
              </div>
              <div className="text-sm mt-2">
                拼音: {currentWord.pinyin}
              </div>
            </div>
          )}
        </div>

        {/* 提示信息 */}
        <div className="mt-6 text-center text-white text-sm opacity-80">
          💡 提示：观察图片内容，听发音，选择或组成正确的词语
        </div>
      </div>
    </div>
  );
};

export default SimplePictureWordGame;