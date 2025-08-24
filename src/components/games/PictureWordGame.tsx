import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAudio } from '../../services/AudioManager';
import { useGameMechanics } from '../../services/GameMechanics';
import { useAppStore } from '../../store/useAppStore';
import { sampleWords, sampleCharacters, getWordById, getCharacterById } from '../../data/sampleData';
import { Word, Character } from '../../types';

interface PictureWordGameProps {
  onComplete?: (score: number) => void;
  onExit?: () => void;
}

const PictureWordGame: React.FC<PictureWordGameProps> = ({ onComplete, onExit }) => {
  const { playCharacterAudio, playSuccessSound, playErrorSound } = useAudio();
  const { awardPoints, calculateAnswerReward } = useGameMechanics();
  const { updateWordProgress } = useAppStore();
  
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [gameMode, setGameMode] = useState<'picture_match' | 'drag_compose'>('picture_match');
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());
  const [matchOptions, setMatchOptions] = useState<Word[]>([]);
  const [draggedCharacters, setDraggedCharacters] = useState<Character[]>([]);
  const [composedWord, setComposedWord] = useState<string[]>([]);
  const [availableCharacters, setAvailableCharacters] = useState<Character[]>([]);
  const [completedCount, setCompletedCount] = useState(0);

  const currentWord = sampleWords[currentWordIndex];
  const totalWords = sampleWords.length;

  // 生成图片匹配选项
  const generateMatchOptions = useCallback((correctWord: Word) => {
    const options = [correctWord];
    const otherWords = sampleWords.filter(w => w.id !== correctWord.id);
    
    // 随机选择2个其他选项
    for (let i = 0; i < 2 && i < otherWords.length; i++) {
      const randomIndex = Math.floor(Math.random() * otherWords.length);
      const randomWord = otherWords[randomIndex];
      if (!options.find(opt => opt.id === randomWord.id)) {
        options.push(randomWord);
      }
    }
    
    return options.sort(() => Math.random() - 0.5);
  }, []);

  // 生成拖拽组字的字符
  const generateDragCharacters = useCallback((correctWord: Word) => {
    const wordCharacters = correctWord.characters.map(id => getCharacterById(id)).filter(Boolean) as Character[];
    const extraCharacters = sampleCharacters
      .filter(char => !correctWord.characters.includes(char.id))
      .slice(0, 3); // 添加3个干扰字符
    
    const allChars = [...wordCharacters, ...extraCharacters];
    return allChars.sort(() => Math.random() - 0.5);
  }, []);

  // 初始化游戏模式
  useEffect(() => {
    if (gameMode === 'picture_match') {
      setMatchOptions(generateMatchOptions(currentWord));
    } else {
      const characters = generateDragCharacters(currentWord);
      setAvailableCharacters(characters);
      setComposedWord([]);
    }
    setStartTime(Date.now());
    setAttempts(0);
    setSelectedOption(null);
    setIsCorrect(null);
  }, [currentWordIndex, gameMode, currentWord, generateMatchOptions, generateDragCharacters]);

  // 播放词语发音
  const playWordSound = useCallback(async () => {
    try {
      await playCharacterAudio(currentWord.audioUrl);
    } catch (error) {
      // 使用Web Speech API作为后备
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(currentWord.word);
        utterance.lang = 'zh-CN';
        utterance.rate = 0.8;
        window.speechSynthesis.speak(utterance);
      }
    }
  }, [currentWord, playCharacterAudio]);

  // 处理图片匹配选择
  const handleMatchSelect = useCallback(async (word: Word) => {
    setSelectedOption(word.id);
    setAttempts(prev => prev + 1);
    
    const timeSpent = (Date.now() - startTime) / 1000;
    const correct = word.id === currentWord.id;
    setIsCorrect(correct);

    if (correct) {
      await playSuccessSound();
      const points = calculateAnswerReward(true, attempts + 1, timeSpent);
      awardPoints(points, `正确识别词语"${currentWord.word}"`);
      setScore(prev => prev + points);
      
      updateWordProgress(currentWord.id, true, timeSpent);
      
      setTimeout(() => {
        nextWord();
      }, 2000);
    } else {
      await playErrorSound();
      updateWordProgress(currentWord.id, false, timeSpent);
      
      setTimeout(() => {
        setSelectedOption(null);
        setIsCorrect(null);
        setStartTime(Date.now());
      }, 1500);
    }
  }, [currentWord, startTime, attempts, playSuccessSound, playErrorSound, calculateAnswerReward, awardPoints, updateWordProgress]);

  // 处理字符拖拽
  const handleCharacterDrop = useCallback((character: Character, position: number) => {
    const newComposedWord = [...composedWord];
    newComposedWord[position] = character.char;
    setComposedWord(newComposedWord);
    
    // 从可用字符中移除
    setAvailableCharacters(prev => prev.filter(c => c.id !== character.id));
  }, [composedWord]);

  // 处理字符移除
  const handleCharacterRemove = useCallback((position: number) => {
    const removedChar = composedWord[position];
    if (removedChar) {
      const character = sampleCharacters.find(c => c.char === removedChar);
      if (character) {
        setAvailableCharacters(prev => [...prev, character]);
      }
      
      const newComposedWord = [...composedWord];
      newComposedWord[position] = '';
      setComposedWord(newComposedWord);
    }
  }, [composedWord]);

  // 检查拖拽组字答案
  const checkDragAnswer = useCallback(async () => {
    const composed = composedWord.join('');
    setAttempts(prev => prev + 1);
    
    const timeSpent = (Date.now() - startTime) / 1000;
    const correct = composed === currentWord.word;
    setIsCorrect(correct);

    if (correct) {
      await playSuccessSound();
      const points = calculateAnswerReward(true, attempts + 1, timeSpent) + 5; // 拖拽游戏额外奖励
      awardPoints(points, `成功组成词语"${currentWord.word}"`);
      setScore(prev => prev + points);
      
      updateWordProgress(currentWord.id, true, timeSpent);
      
      setTimeout(() => {
        nextWord();
      }, 2000);
    } else {
      await playErrorSound();
      updateWordProgress(currentWord.id, false, timeSpent);
      
      setTimeout(() => {
        setIsCorrect(null);
        setStartTime(Date.now());
      }, 1500);
    }
  }, [composedWord, currentWord, startTime, attempts, playSuccessSound, playErrorSound, calculateAnswerReward, awardPoints, updateWordProgress]);

  // 下一个词语
  const nextWord = useCallback(() => {
    if (currentWordIndex < totalWords - 1) {
      setCurrentWordIndex(prev => prev + 1);
      setCompletedCount(prev => prev + 1);
      // 交替游戏模式
      setGameMode(prev => prev === 'picture_match' ? 'drag_compose' : 'picture_match');
    } else {
      onComplete?.(score);
    }
  }, [currentWordIndex, totalWords, score, onComplete]);

  // 重置拖拽游戏
  const resetDragGame = useCallback(() => {
    setComposedWord([]);
    setAvailableCharacters(generateDragCharacters(currentWord));
    setIsCorrect(null);
    setStartTime(Date.now());
  }, [currentWord, generateDragCharacters]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-400 via-blue-500 to-purple-600 p-4">
      <div className="max-w-4xl mx-auto">
        {/* 游戏头部 */}
        <div className="flex justify-between items-center mb-6">
          <button onClick={onExit} className="btn-secondary text-sm">
            ← 退出
          </button>
          
          <div className="text-center">
            <div className="text-white text-lg font-bold">
              看图识词 {currentWordIndex + 1}/{totalWords}
            </div>
            <div className="text-white opacity-80 text-sm">
              模式: {gameMode === 'picture_match' ? '图片匹配' : '拖拽组字'}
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
            animate={{ width: `${((currentWordIndex + 1) / totalWords) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>

        {/* 主要内容区 */}
        <div className="card bg-white rounded-3xl p-8">
          <AnimatePresence mode="wait">
            {gameMode === 'picture_match' ? (
              <motion.div
                key="picture_match"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 50 }}
                transition={{ duration: 0.5 }}
              >
                {/* 图片匹配模式 */}
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold text-gray-800 mb-6">
                    🖼️ 看图选词
                  </h3>
                  
                  {/* 图片区域 */}
                  <div className="mb-6">
                    <div className="w-48 h-48 mx-auto bg-gradient-to-br from-blue-100 to-purple-100 rounded-3xl flex items-center justify-center text-6xl mb-4">
                      🖼️
                    </div>
                    <p className="text-gray-600">
                      图片内容: {currentWord.meaning}
                    </p>
                    <motion.button
                      className="mt-2 px-4 py-2 bg-blue-500 text-white rounded-xl text-sm"
                      onClick={playWordSound}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      🔊 听发音
                    </motion.button>
                  </div>

                  {/* 选项 */}
                  <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
                    {matchOptions.map((option) => (
                      <motion.button
                        key={option.id}
                        className={`
                          p-4 rounded-2xl text-2xl font-bold transition-all duration-300
                          ${selectedOption === option.id 
                            ? isCorrect 
                              ? 'bg-green-500 text-white' 
                              : 'bg-red-500 text-white'
                            : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                          }
                        `}
                        onClick={() => handleMatchSelect(option)}
                        disabled={selectedOption !== null}
                        whileHover={{ scale: selectedOption === null ? 1.05 : 1 }}
                        whileTap={{ scale: selectedOption === null ? 0.95 : 1 }}
                        animate={
                          selectedOption === option.id && isCorrect
                            ? { scale: [1, 1.2, 1] }
                            : selectedOption === option.id && isCorrect === false
                            ? { x: [-10, 10, -10, 10, 0] }
                            : {}
                        }
                      >
                        {option.word}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="drag_compose"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.5 }}
              >
                {/* 拖拽组字模式 */}
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold text-gray-800 mb-6">
                    🧩 拖拽组字
                  </h3>
                  
                  <p className="text-gray-600 mb-6">
                    拖动汉字组成词语: <span className="font-bold">{currentWord.meaning}</span>
                  </p>
                  
                  <motion.button
                    className="mb-6 px-4 py-2 bg-purple-500 text-white rounded-xl text-sm"
                    onClick={playWordSound}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    🔊 听目标发音
                  </motion.button>

                  {/* 组字区域 */}
                  <div className="mb-8">
                    <div className="flex justify-center gap-2 mb-4">
                      {currentWord.characters.map((_, index) => (
                        <motion.div
                          key={index}
                          className={`
                            w-16 h-16 border-2 border-dashed border-gray-300 rounded-xl 
                            flex items-center justify-center text-2xl font-bold
                            ${composedWord[index] ? 'bg-blue-100 border-blue-300' : 'bg-gray-50'}
                          `}
                          onClick={() => composedWord[index] && handleCharacterRemove(index)}
                          whileHover={{ scale: composedWord[index] ? 1.05 : 1 }}
                        >
                          {composedWord[index] || '?'}
                        </motion.div>
                      ))}
                    </div>
                    
                    <div className="text-lg font-bold text-gray-700">
                      {composedWord.join('') || '请拖拽汉字'}
                    </div>
                  </div>

                  {/* 可用字符 */}
                  <div className="mb-6">
                    <h4 className="text-lg font-bold text-gray-700 mb-4">可用汉字:</h4>
                    <div className="flex flex-wrap justify-center gap-3">
                      {availableCharacters.map((character) => (
                        <motion.button
                          key={character.id}
                          className="w-14 h-14 bg-yellow-100 border-2 border-yellow-300 rounded-xl text-xl font-bold text-gray-800 hover:bg-yellow-200"
                          onClick={() => {
                            const emptyIndex = composedWord.findIndex(char => !char);
                            if (emptyIndex !== -1) {
                              handleCharacterDrop(character, emptyIndex);
                            }
                          }}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          drag
                        >
                          {character.char}
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  {/* 控制按钮 */}
                  <div className="flex gap-4 justify-center">
                    <motion.button
                      className="btn-secondary"
                      onClick={resetDragGame}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      🔄 重新开始
                    </motion.button>
                    
                    <motion.button
                      className="btn-primary"
                      onClick={checkDragAnswer}
                      disabled={composedWord.some(char => !char)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      ✅ 检查答案
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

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
                  <div className="text-center">
                    <div className="text-3xl mb-2">🎉 太棒了！</div>
                    <div className="text-lg">
                      正确答案是 "{currentWord.word}" ({currentWord.meaning})
                    </div>
                    <div className="text-sm mt-2">
                      拼音: {currentWord.pinyin}
                    </div>
                  </div>
                ) : (
                  <div className="text-center">
                    <div className="text-3xl mb-2">😅 再试试看</div>
                    <div>
                      {gameMode === 'picture_match' 
                        ? '仔细看图片，选择正确的词语' 
                        : '检查字符顺序，组成正确的词语'
                      }
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 提示信息 */}
        <div className="mt-6 text-center text-white text-sm opacity-80">
          💡 提示：观察图片内容，听发音，选择或组成正确的词语
        </div>
      </div>
    </div>
  );
};

export default PictureWordGame;