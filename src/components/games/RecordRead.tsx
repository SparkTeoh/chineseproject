import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAudio } from '../../services/AudioManager';
import { useGameMechanics } from '../../services/GameMechanics';
import { useAppStore } from '../../store/useAppStore';
import { sampleCharacters, sampleWords } from '../../data/sampleData';

interface RecordReadProps {
  onComplete?: (score: number) => void;
  onExit?: () => void;
}

interface ReadingMaterial {
  id: string;
  type: 'character' | 'word' | 'sentence';
  content: string;
  pinyin: string;
  meaning: string;
  difficulty: number;
}

interface RecordingResult {
  audioBlob: Blob;
  duration: number;
  timestamp: Date;
}

const RecordRead: React.FC<RecordReadProps> = ({ onComplete, onExit }) => {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const { playCharacterAudio, playSuccessSound, playErrorSound } = useAudio();
  const { awardPoints, calculateAnswerReward } = useGameMechanics();
  const { updateCharacterProgress, updateWordProgress } = useAppStore();
  
  const [currentMaterialIndex, setCurrentMaterialIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingResult, setRecordingResult] = useState<RecordingResult | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());
  const [feedback, setFeedback] = useState<any>(null);
  const [completedCount, setCompletedCount] = useState(0);
  const [recordingTime, setRecordingTime] = useState(0);
  const [maxRecordingTime] = useState(10); // 最大录音时间（秒）

  // 准备朗读材料
  const readingMaterials: ReadingMaterial[] = [
    // 汉字
    ...sampleCharacters.map(char => ({
      id: char.id,
      type: 'character' as const,
      content: char.char,
      pinyin: char.pinyin,
      meaning: char.meaning,
      difficulty: char.difficulty
    })),
    // 词语
    ...sampleWords.map(word => ({
      id: word.id,
      type: 'word' as const,
      content: word.word,
      pinyin: word.pinyin,
      meaning: word.meaning,
      difficulty: word.difficulty
    })),
    // 简单句子
    {
      id: 'sentence_1',
      type: 'sentence' as const,
      content: '我爱学习中文。',
      pinyin: 'wǒ ài xué xí zhōng wén',
      meaning: '表达对学习中文的喜爱',
      difficulty: 3
    },
    {
      id: 'sentence_2',
      type: 'sentence' as const,
      content: '小猫在大树下玩。',
      pinyin: 'xiǎo māo zài dà shù xià wán',
      meaning: '描述小猫玩耍的场景',
      difficulty: 3
    },
    {
      id: 'sentence_3',
      type: 'sentence' as const,
      content: '太阳从东边升起。',
      pinyin: 'tài yáng cóng dōng biān shēng qǐ',
      meaning: '描述自然现象',
      difficulty: 4
    }
  ];

  const currentMaterial = readingMaterials[currentMaterialIndex];
  const totalMaterials = readingMaterials.length;

  // 录音时间计时器
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime(prev => {
          if (prev >= maxRecordingTime) {
            stopRecording();
            return maxRecordingTime;
          }
          return prev + 0.1;
        });
      }, 100);
    } else {
      setRecordingTime(0);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording, maxRecordingTime]);

  // 播放标准发音
  const playStandardAudio = useCallback(async () => {
    if (currentMaterial.type === 'sentence') {
      // 对于句子，使用语音合成
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(currentMaterial.content);
        utterance.lang = 'zh-CN';
        utterance.rate = 0.8;
        window.speechSynthesis.speak(utterance);
      }
    } else {
      // 对于汉字和词语，尝试播放音频文件
      try {
        const audioUrl = currentMaterial.type === 'character' 
          ? sampleCharacters.find(c => c.id === currentMaterial.id)?.audioUrl
          : sampleWords.find(w => w.id === currentMaterial.id)?.audioUrl;
        
        if (audioUrl) {
          await playCharacterAudio(audioUrl);
        } else {
          throw new Error('音频文件不存在');
        }
      } catch (error) {
        // 后备语音合成
        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(currentMaterial.content);
          utterance.lang = 'zh-CN';
          utterance.rate = 0.8;
          window.speechSynthesis.speak(utterance);
        }
      }
    }
  }, [currentMaterial, playCharacterAudio]);

  // 开始录音
  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      audioChunksRef.current = [];
      mediaRecorderRef.current = new MediaRecorder(stream);
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setRecordingResult({
          audioBlob,
          duration: recordingTime,
          timestamp: new Date()
        });
        
        // 停止所有音轨
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorderRef.current.start();
      setIsRecording(true);
      setStartTime(Date.now());
      
    } catch (error) {
      console.error('录音失败:', error);
      alert('无法访问麦克风，请检查权限设置。');
    }
  }, [recordingTime]);

  // 停止录音
  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, [isRecording]);

  // 播放录音
  const playRecording = useCallback(() => {
    if (!recordingResult) return;
    
    const audioUrl = URL.createObjectURL(recordingResult.audioBlob);
    const audio = new Audio(audioUrl);
    
    setIsPlaying(true);
    
    audio.onended = () => {
      setIsPlaying(false);
      URL.revokeObjectURL(audioUrl);
    };
    
    audio.onerror = () => {
      setIsPlaying(false);
      URL.revokeObjectURL(audioUrl);
    };
    
    audio.play();
  }, [recordingResult]);

  // 评估录音质量（简化版）
  const evaluateRecording = useCallback(async () => {
    if (!recordingResult) return;
    
    setAttempts(prev => prev + 1);
    const timeSpent = (Date.now() - startTime) / 1000;
    
    // 简化的评分逻辑（实际项目中可以使用AI语音识别）
    let score = 5; // 基础分
    
    // 录音时长评分
    const idealDuration = currentMaterial.content.length * 0.8; // 理想时长
    const durationDiff = Math.abs(recordingResult.duration - idealDuration);
    if (durationDiff < 1) score += 2;
    else if (durationDiff < 2) score += 1;
    
    // 难度调整
    if (currentMaterial.difficulty <= 2) score += 1;
    
    // 尝试次数调整
    if (attempts === 1) score += 2;
    else if (attempts === 2) score += 1;
    
    const finalScore = Math.min(Math.max(score, 1), 10);
    const isGood = finalScore >= 6;
    
    setFeedback({
      score: finalScore,
      isGood,
      message: isGood 
        ? ['发音很棒！', '继续保持！', '声音很清晰！'][Math.floor(Math.random() * 3)]
        : ['再试一次吧！', '慢慢来，不着急！', '多练习会更好！'][Math.floor(Math.random() * 3)],
      suggestions: isGood 
        ? [`你的发音得了${finalScore}分，非常好！`]
        : [`得分${finalScore}分，继续努力！`, '可以多听几遍标准发音']
    });
    
    if (isGood) {
      await playSuccessSound();
      const points = calculateAnswerReward(true, attempts, timeSpent) + finalScore;
      awardPoints(points, `完成朗读"${currentMaterial.content}"`);
      setScore(prev => prev + points);
      
      // 更新学习进度
      if (currentMaterial.type === 'character') {
        updateCharacterProgress(currentMaterial.id, true, timeSpent);
      } else if (currentMaterial.type === 'word') {
        updateWordProgress(currentMaterial.id, true, timeSpent);
      }
      
      setTimeout(() => {
        nextMaterial();
      }, 3000);
    } else {
      await playErrorSound();
    }
  }, [
    recordingResult, 
    startTime, 
    attempts, 
    currentMaterial, 
    playSuccessSound, 
    playErrorSound, 
    calculateAnswerReward, 
    awardPoints, 
    updateCharacterProgress, 
    updateWordProgress
  ]);

  // 下一个材料
  const nextMaterial = useCallback(() => {
    if (currentMaterialIndex < totalMaterials - 1) {
      setCurrentMaterialIndex(prev => prev + 1);
      setCompletedCount(prev => prev + 1);
      setRecordingResult(null);
      setFeedback(null);
      setAttempts(0);
      setRecordingTime(0);
    } else {
      onComplete?.(score);
    }
  }, [currentMaterialIndex, totalMaterials, score, onComplete]);

  // 重新录音
  const retryRecording = useCallback(() => {
    setRecordingResult(null);
    setFeedback(null);
    setRecordingTime(0);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-400 via-cyan-500 to-blue-600 p-4">
      <div className="max-w-4xl mx-auto">
        {/* 游戏头部 */}
        <div className="flex justify-between items-center mb-6">
          <button onClick={onExit} className="btn-secondary text-sm">
            ← 退出
          </button>
          
          <div className="text-center">
            <div className="text-white text-lg font-bold">
              🎙️ 录音朗读 {currentMaterialIndex + 1}/{totalMaterials}
            </div>
            <div className="text-white opacity-80 text-sm">
              类型: {currentMaterial.type === 'character' ? '汉字' : 
                      currentMaterial.type === 'word' ? '词语' : '句子'}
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
            animate={{ width: `${((currentMaterialIndex + 1) / totalMaterials) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>

        {/* 主要内容区 */}
        <div className="card bg-white rounded-3xl p-8">
          <div className="text-center">
            {/* 朗读内容展示 */}
            <div className="mb-8">
              <h3 className="text-2xl font-bold text-gray-800 mb-6">
                请朗读以下内容
              </h3>
              
              <div className="mb-6">
                <div className="text-6xl font-bold text-blue-600 mb-4 font-chinese">
                  {currentMaterial.content}
                </div>
                <div className="text-2xl text-gray-600 mb-2">
                  {currentMaterial.pinyin}
                </div>
                <div className="text-lg text-gray-500">
                  {currentMaterial.meaning}
                </div>
              </div>

              <motion.button
                className="btn-secondary mb-8"
                onClick={playStandardAudio}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                🔊 听标准发音
              </motion.button>
            </div>

            {/* 录音控制区 */}
            <div className="mb-8">
              {!recordingResult ? (
                <div>
                  {!isRecording ? (
                    <motion.button
                      className="w-32 h-32 bg-gradient-to-br from-red-400 to-red-600 rounded-full text-white text-4xl flex items-center justify-center mx-auto mb-4 shadow-lg"
                      onClick={startRecording}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      🎙️
                    </motion.button>
                  ) : (
                    <div>
                      <motion.button
                        className="w-32 h-32 bg-gradient-to-br from-gray-400 to-gray-600 rounded-full text-white text-4xl flex items-center justify-center mx-auto mb-4 shadow-lg"
                        onClick={stopRecording}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 0.5, repeat: Infinity }}
                      >
                        ⏹️
                      </motion.button>
                      
                      {/* 录音时间显示 */}
                      <div className="mb-4">
                        <div className="text-lg font-bold text-red-600">
                          录音中... {recordingTime.toFixed(1)}s / {maxRecordingTime}s
                        </div>
                        <div className="w-64 mx-auto bg-gray-200 rounded-full h-2 mt-2">
                          <motion.div
                            className="bg-red-500 rounded-full h-full"
                            animate={{ width: `${(recordingTime / maxRecordingTime) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <p className="text-gray-600">
                    {!isRecording ? '点击红色按钮开始录音' : '正在录音，点击停止按钮结束'}
                  </p>
                </div>
              ) : (
                <div>
                  {/* 录音完成后的操作 */}
                  <div className="text-2xl mb-4">✅ 录音完成！</div>
                  <div className="text-gray-600 mb-6">
                    录音时长: {recordingResult.duration.toFixed(1)} 秒
                  </div>
                  
                  <div className="flex gap-4 justify-center mb-6">
                    <motion.button
                      className="btn-secondary"
                      onClick={playRecording}
                      disabled={isPlaying}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {isPlaying ? '播放中...' : '🔊 试听录音'}
                    </motion.button>
                    
                    <motion.button
                      className="btn-secondary"
                      onClick={retryRecording}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      🔄 重新录音
                    </motion.button>
                    
                    <motion.button
                      className="btn-primary"
                      onClick={evaluateRecording}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      ✅ 提交评分
                    </motion.button>
                  </div>
                </div>
              )}
            </div>

            {/* 反馈信息 */}
            <AnimatePresence>
              {feedback && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className={`p-6 rounded-2xl ${
                    feedback.isGood 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  <div className="text-center">
                    <div className="text-4xl mb-3">
                      {feedback.isGood ? '🌟' : '💪'}
                    </div>
                    <div className="text-xl font-bold mb-2">
                      {feedback.message}
                    </div>
                    <div className="text-lg mb-3">
                      评分: {feedback.score}/10
                    </div>
                    <div className="space-y-1">
                      {feedback.suggestions.map((suggestion: string, index: number) => (
                        <p key={index} className="text-sm">
                          • {suggestion}
                        </p>
                      ))}
                    </div>
                    
                    {feedback.isGood && (
                      <motion.div
                        className="mt-4 text-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1 }}
                      >
                        准备下一个内容...
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* 提示信息 */}
        <div className="mt-6 text-center text-white text-sm opacity-80">
          💡 提示：先听标准发音，然后清晰地朗读内容，注意发音准确
        </div>
      </div>
    </div>
  );
};

export default RecordRead;