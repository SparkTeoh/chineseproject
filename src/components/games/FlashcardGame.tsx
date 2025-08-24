import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAudio } from '../../services/AudioManager';
import { useGameMechanics } from '../../services/GameMechanics';
import { useAppStore } from '../../store/useAppStore';
import { useMobileOptimization } from '../../hooks/useMobileOptimization';
import { sampleCharacters, getCharacterById } from '../../data/sampleData';
import { Character } from '../../types';

interface FlashcardGameProps {
  onComplete?: (score: number) => void;
  onExit?: () => void;
}

const FlashcardGame: React.FC<FlashcardGameProps> = ({ onComplete, onExit }) => {
  const { playCharacterAudio, playSuccessSound, playErrorSound } = useAudio();
  const { awardPoints, calculateAnswerReward } = useGameMechanics();
  const { updateCharacterProgress } = useAppStore();
  const { 
    deviceInfo, 
    hapticFeedback, 
    hapticPatterns, 
    createGestureHandler, 
    createOptimizedClickHandler,
    mobileClasses 
  } = useMobileOptimization();
  
  const [currentCharacterIndex, setCurrentCharacterIndex] = useState(0);
  const [gameMode, setGameMode] = useState<'learn' | 'quiz'>('learn');
  const [showOptions, setShowOptions] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());
  const [quizOptions, setQuizOptions] = useState<Character[]>([]);
  const [completedCount, setCompletedCount] = useState(0);

  const currentCharacter = sampleCharacters[currentCharacterIndex];
  const totalCharacters = sampleCharacters.length;

  // 生成测验选项
  const generateQuizOptions = useCallback((correctCharacter: Character) => {
    const options = [correctCharacter];
    const otherCharacters = sampleCharacters.filter(c => c.id !== correctCharacter.id);
    
    // 随机选择2个其他选项
    for (let i = 0; i < 2 && i < otherCharacters.length; i++) {
      const randomIndex = Math.floor(Math.random() * otherCharacters.length);
      const randomChar = otherCharacters[randomIndex];
      if (!options.find(opt => opt.id === randomChar.id)) {
        options.push(randomChar);
      }
    }
    
    // 打乱顺序
    return options.sort(() => Math.random() - 0.5);
  }, []);

  // 开始测验模式
  const startQuiz = useCallback(() => {
    setGameMode('quiz');
    setQuizOptions(generateQuizOptions(currentCharacter));
    setShowOptions(true);
    setStartTime(Date.now());
  }, [currentCharacter, generateQuizOptions]);

  // 播放汉字发音
  const playCharacterSound = useCallback(async () => {
    try {
      // 优先使用真实音频文件，如果不存在则使用语音合成
      await playCharacterAudio(currentCharacter.audioUrl);
    } catch (error) {
      // 使用Web Speech API作为后备
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(currentCharacter.char);
        utterance.lang = 'zh-CN';
        utterance.rate = 0.8;
        window.speechSynthesis.speak(utterance);
      }
    }
  }, [currentCharacter, playCharacterAudio]);

  // 处理选项选择
  const handleOptionSelect = useCallback(async (character: Character) => {
    setSelectedOption(character.id);
    setAttempts(prev => prev + 1);
    
    const timeSpent = (Date.now() - startTime) / 1000;
    const correct = character.id === currentCharacter.id;
    setIsCorrect(correct);

    if (correct) {
      await playSuccessSound();
      hapticFeedback(hapticPatterns.success); // 成功触觉反馈
      const points = calculateAnswerReward(true, attempts + 1, timeSpent);
      const reward = awardPoints(points, `正确识别汉字"${currentCharacter.char}"`);
      setScore(prev => prev + points);
      
      // 更新字符学习进度
      updateCharacterProgress(currentCharacter.id, true, timeSpent);
      
      // 延迟后进入下一个字符
      setTimeout(() => {
        nextCharacter();
      }, 1500);
    } else {
      await playErrorSound();
      hapticFeedback(hapticPatterns.error); // 错误触觉反馈
      updateCharacterProgress(currentCharacter.id, false, timeSpent);
      
      // 允许重试
      setTimeout(() => {
        setSelectedOption(null);
        setIsCorrect(null);
        setStartTime(Date.now());
      }, 1000);
    }
  }, [
    currentCharacter, 
    startTime, 
    attempts, 
    playSuccessSound, 
    playErrorSound, 
    hapticFeedback,
    hapticPatterns,
    calculateAnswerReward, 
    awardPoints, 
    updateCharacterProgress
  ]);

  // 下一个字符
  const nextCharacter = useCallback(() => {
    if (currentCharacterIndex < totalCharacters - 1) {
      setCurrentCharacterIndex(prev => prev + 1);
      setCompletedCount(prev => prev + 1);
      setGameMode('learn');
      setShowOptions(false);
      setSelectedOption(null);
      setIsCorrect(null);
      setAttempts(0);
    } else {
      // 游戏完成
      onComplete?.(score);
    }
  }, [currentCharacterIndex, totalCharacters, score, onComplete]);

  // 创建优化的点击处理器
  const optimizedPlaySound = createOptimizedClickHandler(
    () => {
      playCharacterSound();
      hapticFeedback(hapticPatterns.tap);
    },
    { hapticOnClick: true }
  );

  // 手势处理器
  const gestureHandler = createGestureHandler((gesture, event, data) => {
    if (gesture === 'swipeLeft' && currentCharacterIndex < totalCharacters - 1) {
      // 左滑进入下一个字符
      if (gameMode === 'learn') {
        nextCharacter();
        hapticFeedback(hapticPatterns.notification);
      }
    } else if (gesture === 'swipeRight' && currentCharacterIndex > 0) {
      // 右滑回到上一个字符
      if (gameMode === 'learn') {
        setCurrentCharacterIndex(prev => prev - 1);
        setGameMode('learn');
        setShowOptions(false);
        setSelectedOption(null);
        setIsCorrect(null);
        setAttempts(0);
        hapticFeedback(hapticPatterns.notification);
      }
    } else if (gesture === 'tap') {
      // 点击播放发音
      if (gameMode === 'learn') {
        playCharacterSound();
      }
    } else if (gesture === 'longPress') {
      // 长按显示更多信息
      hapticFeedback(hapticPatterns.longPress);
    }
  });

  // 初始化时播放发音
  useEffect(() => {
    if (gameMode === 'learn') {
      const timer = setTimeout(() => {
        playCharacterSound();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [currentCharacterIndex, gameMode, playCharacterSound]);

  return (
    <div 
      className={`min-h-screen bg-gradient-to-br from-blue-400 via-purple-500 to-pink-400 p-4 ${mobileClasses.base} ${mobileClasses.touch} ${mobileClasses.orientation}`}
      {...gestureHandler}
    >
      <div className="max-w-4xl mx-auto">
        {/* 游戏头部 */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={createOptimizedClickHandler(onExit || (() => {}), { hapticOnClick: true })}
            className={`btn-secondary text-sm ${
              deviceInfo.isMobile ? 'min-h-[44px] px-4' : ''
            }`}
          >
            ← 退出
          </button>
          
          <div className="text-center">
            <div className="text-white text-lg font-bold">
              字卡学习 {currentCharacterIndex + 1}/{totalCharacters}
            </div>
            <div className="text-white opacity-80 text-sm">
              得分: {score}
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-white text-sm">
              已完成: {completedCount}
            </div>
          </div>
        </div>

        {/* 进度条 */}
        <div className="bg-white bg-opacity-20 rounded-full h-2 mb-8">
          <motion.div
            className="bg-white rounded-full h-full"
            initial={{ width: 0 }}
            animate={{ width: `${((currentCharacterIndex + 1) / totalCharacters) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>

        {/* 主要内容区 */}
        <div className="card bg-white rounded-3xl p-8 text-center">
          <AnimatePresence mode="wait">
            {gameMode === 'learn' ? (
              <motion.div
                key="learn"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.5 }}
              >
                {/* 学习模式 */}
                <div className="mb-8">
                  <motion.div
                    className={`character-display text-blue-600 mb-4 cursor-pointer select-none ${
                      deviceInfo.isMobile ? 'touch-manipulation' : ''
                    }`}
                    onClick={optimizedPlaySound}
                    whileHover={{ scale: deviceInfo.isDesktop ? 1.1 : 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    {...gestureHandler}
                  >
                    {currentCharacter.char}
                  </motion.div>
                  
                  <div className="space-y-3">
                    <div className="text-2xl text-gray-700 font-bold">
                      {currentCharacter.pinyin}
                    </div>
                    <div className="text-lg text-gray-600">
                      {currentCharacter.meaning}
                    </div>
                  </div>
                </div>

                {/* 图片占位符 */}
                <div className="mb-8">
                  <div className="w-32 h-32 mx-auto bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl flex items-center justify-center text-4xl">
                    🖼️
                  </div>
                  <p className="text-sm text-gray-500 mt-2">
                    图片: {currentCharacter.meaning}
                  </p>
                </div>

                {/* 控制按钮 */}
                <div className={`flex gap-4 justify-center ${
                  deviceInfo.isMobile ? 'flex-col items-center' : ''
                }`}>
                  <motion.button
                    className={`btn-secondary ${
                      deviceInfo.isMobile ? 'min-h-[48px] w-full max-w-xs touch-manipulation' : ''
                    }`}
                    onClick={createOptimizedClickHandler(
                      playCharacterSound,
                      { hapticOnClick: true }
                    )}
                    whileHover={{ scale: deviceInfo.isDesktop ? 1.05 : 1.02 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    🔊 再听一遍
                  </motion.button>
                  
                  <motion.button
                    className={`btn-primary ${
                      deviceInfo.isMobile ? 'min-h-[48px] w-full max-w-xs touch-manipulation' : ''
                    }`}
                    onClick={createOptimizedClickHandler(
                      startQuiz,
                      { hapticOnClick: true }
                    )}
                    whileHover={{ scale: deviceInfo.isDesktop ? 1.05 : 1.02 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    🎯 开始测验
                  </motion.button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="quiz"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -50 }}
                transition={{ duration: 0.5 }}
              >
                {/* 测验模式 */}
                <div className="mb-8">
                  <div className="text-2xl text-gray-800 mb-6">
                    🎧 听音识字
                  </div>
                  
                  <motion.button
                    className={`w-24 h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-full text-white text-4xl mb-6 mx-auto flex items-center justify-center touch-manipulation ${
                      deviceInfo.isMobile ? 'active:scale-95' : ''
                    }`}
                    onClick={createOptimizedClickHandler(
                      playCharacterSound,
                      { hapticOnClick: true }
                    )}
                    whileHover={{ scale: deviceInfo.isDesktop ? 1.1 : 1.05 }}
                    whileTap={{ scale: 0.9 }}
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    🔊
                  </motion.button>
                  
                  <p className="text-gray-600 mb-8">
                    点击播放按钮听发音，然后选择正确的汉字
                  </p>
                </div>

                {/* 选项 */}
                <div className={`grid gap-4 max-w-md mx-auto ${
                  deviceInfo.isMobile 
                    ? 'grid-cols-1 gap-3' 
                    : deviceInfo.isTablet 
                    ? 'grid-cols-2 gap-4'
                    : 'grid-cols-3 gap-4'
                }`}>
                  {quizOptions.map((option) => (
                    <motion.button
                      key={option.id}
                      className={`
                        rounded-2xl text-3xl font-bold transition-all duration-300 touch-manipulation
                        ${
                          deviceInfo.isMobile 
                            ? 'h-16 w-full min-h-[48px]' 
                            : 'w-20 h-20'
                        }
                        ${selectedOption === option.id 
                          ? isCorrect 
                            ? 'bg-green-500 text-white' 
                            : 'bg-red-500 text-white'
                          : 'bg-gray-100 text-gray-800 hover:bg-gray-200 active:bg-gray-300'
                        }
                      `}
                      onClick={createOptimizedClickHandler(
                        () => handleOptionSelect(option),
                        { hapticOnClick: true }
                      )}
                      disabled={selectedOption !== null}
                      whileHover={{ scale: selectedOption === null ? (deviceInfo.isDesktop ? 1.05 : 1.02) : 1 }}
                      whileTap={{ scale: selectedOption === null ? 0.95 : 1 }}
                      animate={
                        selectedOption === option.id && isCorrect
                          ? { scale: [1, 1.2, 1] }
                          : selectedOption === option.id && isCorrect === false
                          ? { x: [-10, 10, -10, 10, 0] }
                          : {}
                      }
                    >
                      {option.char}
                    </motion.button>
                  ))}
                </div>

                {/* 反馈信息 */}
                <AnimatePresence>
                  {isCorrect !== null && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className={`mt-6 p-4 rounded-2xl ${
                        isCorrect 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {isCorrect ? (
                        <div>
                          <div className="text-2xl mb-2">🎉 太棒了！</div>
                          <div>正确答案是 "{currentCharacter.char}"</div>
                          <div className="text-sm mt-1">+{calculateAnswerReward(true, attempts, (Date.now() - startTime) / 1000)} 分</div>
                        </div>
                      ) : (
                        <div>
                          <div className="text-2xl mb-2">😅 再试试看</div>
                          <div>仔细听发音，选择正确的汉字</div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 提示信息 */}
        <div className="mt-6 text-center text-white text-sm opacity-80">
          💡 提示：先学习汉字的读音和含义，然后通过测验巩固记忆
          {deviceInfo.isMobile && (
            <div className="mt-2">
              📱 滑动切换字符，长按查看详情
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FlashcardGame;