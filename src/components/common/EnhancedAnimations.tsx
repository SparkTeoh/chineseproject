import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { useHapticFeedback } from '../../hooks/useMobileOptimization';

// 动画配置类型
interface AnimationConfig {
  duration: number;
  delay: number;
  easing: string;
  intensity: 'subtle' | 'normal' | 'strong';
}

// 反馈类型
type FeedbackType = 'success' | 'error' | 'encouragement' | 'milestone' | 'hint';

// 个性化鼓励系统接口
interface EncouragementSystem {
  generateMessage: (type: FeedbackType, context?: any) => string;
  getAnimationType: (type: FeedbackType) => string;
  shouldShowEncouragement: (userProgress: any) => boolean;
}

// 多模态反馈组件
interface MultiModalFeedbackProps {
  type: FeedbackType;
  message?: string;
  onComplete?: () => void;
  intensity?: 'subtle' | 'normal' | 'strong';
  userProgress?: any;
}

export const MultiModalFeedback: React.FC<MultiModalFeedbackProps> = ({
  type,
  message,
  onComplete,
  intensity = 'normal',
  userProgress
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const { successPattern, errorPattern, lightTap } = useHapticFeedback();
  const controls = useAnimation();

  // 个性化鼓励系统
  const encouragementSystem: EncouragementSystem = {
    generateMessage: (feedbackType: FeedbackType, context?: any) => {
      const messages = {
        success: [
          '太棒了！你答对了！🎉',
          '做得很好！继续加油！⭐',
          '完全正确！你真聪明！🌟',
          '太厉害了！再来一个！🚀',
          '答得很棒！你是小天才！✨'
        ],
        error: [
          '没关系，再试一次吧！💪',
          '加油！相信你能做到！🌈',
          '不要放弃，你快成功了！🎯',
          '练习让我们更强大！📚',
          '每次尝试都是进步！🌱'
        ],
        encouragement: [
          '你今天学得真认真！👏',
          '看到你在努力学习，真棒！🌟',
          '你的进步让人惊喜！🎊',
          '坚持学习的你最可爱！💕',
          '每一天都在变得更聪明！🧠'
        ],
        milestone: [
          '恭喜达成新里程碑！🏆',
          '你解锁了新成就！🎖️',
          '这是个重要的进步！🌟',
          '你的努力得到了回报！✨',
          '又完成了一个目标！🎯'
        ],
        hint: [
          '小提示：仔细观察一下～👀',
          '试试从另一个角度思考🤔',
          '答案就在你面前哦！💡',
          '慢慢来，你能找到答案的！🔍',
          '相信自己的第一感觉！❤️'
        ]
      };
      
      const messageArray = messages[feedbackType] || messages.success;
      return message || messageArray[Math.floor(Math.random() * messageArray.length)];
    },

    getAnimationType: (feedbackType: FeedbackType) => {
      const animations = {
        success: 'bounce',
        error: 'shake',
        encouragement: 'glow',
        milestone: 'celebration',
        hint: 'pulse'
      };
      return animations[feedbackType] || 'bounce';
    },

    shouldShowEncouragement: (progress: any) => {
      if (!progress) return true;
      
      // 根据用户进度决定是否显示鼓励
      const { consecutiveCorrect = 0, totalScore = 0, learningStreak = 0 } = progress;
      
      return (
        consecutiveCorrect > 0 && consecutiveCorrect % 3 === 0 || // 连续答对3题
        totalScore > 0 && totalScore % 50 === 0 || // 每50分
        learningStreak > 0 && learningStreak % 5 === 0 // 每5天学习
      );
    }
  };

  // 动画变体
  const animationVariants = {
    bounce: {
      initial: { scale: 0.3, opacity: 0 },
      animate: { 
        scale: [0.3, 1.2, 1], 
        opacity: 1,
        rotate: [0, -5, 5, 0]
      },
      exit: { scale: 0.8, opacity: 0 }
    },
    shake: {
      initial: { x: 0 },
      animate: { 
        x: [-10, 10, -10, 10, -5, 5, 0],
        scale: [1, 1.05, 1]
      },
      exit: { opacity: 0 }
    },
    glow: {
      initial: { scale: 0.8, opacity: 0 },
      animate: { 
        scale: 1, 
        opacity: 1,
        boxShadow: [
          '0 0 0px rgba(255, 215, 0, 0)',
          '0 0 20px rgba(255, 215, 0, 0.6)',
          '0 0 40px rgba(255, 215, 0, 0.4)',
          '0 0 20px rgba(255, 215, 0, 0.6)',
          '0 0 0px rgba(255, 215, 0, 0)'
        ]
      },
      exit: { scale: 0.8, opacity: 0 }
    },
    celebration: {
      initial: { scale: 0 },
      animate: { 
        scale: [0, 1.3, 1],
        rotate: [0, 360],
        opacity: 1
      },
      exit: { scale: 0, opacity: 0 }
    },
    pulse: {
      initial: { scale: 1 },
      animate: { 
        scale: [1, 1.1, 1],
        opacity: [0.7, 1, 0.7]
      },
      exit: { opacity: 0 }
    }
  };

  const intensityConfig = {
    subtle: { duration: 0.3, force: 0.5 },
    normal: { duration: 0.6, force: 1.0 },
    strong: { duration: 1.0, force: 1.5 }
  };

  const config = intensityConfig[intensity];
  const animationType = encouragementSystem.getAnimationType(type);
  const displayMessage = encouragementSystem.generateMessage(type, userProgress);

  useEffect(() => {
    // 触觉反馈
    if (type === 'success') {
      successPattern();
    } else if (type === 'error') {
      errorPattern();
    } else {
      lightTap();
    }

    // 自动隐藏
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(() => onComplete?.(), 300);
    }, config.duration * 1000 + 1500);

    return () => clearTimeout(timer);
  }, [type, config.duration, onComplete, successPattern, errorPattern, lightTap]);

  const variant = animationVariants[animationType as keyof typeof animationVariants];

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className={`
              relative p-8 rounded-3xl shadow-2xl text-center max-w-sm mx-4
              ${type === 'success' ? 'bg-gradient-to-br from-green-400 to-green-600' : ''}
              ${type === 'error' ? 'bg-gradient-to-br from-red-400 to-red-600' : ''}
              ${type === 'encouragement' ? 'bg-gradient-to-br from-yellow-400 to-orange-500' : ''}
              ${type === 'milestone' ? 'bg-gradient-to-br from-purple-500 to-pink-600' : ''}
              ${type === 'hint' ? 'bg-gradient-to-br from-blue-400 to-blue-600' : ''}
              text-white
            `}
            variants={variant}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{
              duration: config.duration,
              ease: "easeOut",
              repeat: animationType === 'pulse' ? 2 : 0
            }}
          >
            {/* 背景动画元素 */}
            {type === 'success' && (
              <div className="absolute inset-0 overflow-hidden rounded-3xl">
                {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-4 h-4 bg-white rounded-full opacity-70"
                    initial={{ 
                      x: '50%', 
                      y: '50%', 
                      scale: 0 
                    }}
                    animate={{ 
                      x: `${50 + (Math.random() - 0.5) * 200}%`,
                      y: `${50 + (Math.random() - 0.5) * 200}%`,
                      scale: [0, 1, 0],
                      opacity: [0, 1, 0]
                    }}
                    transition={{ 
                      duration: 1.5, 
                      delay: i * 0.1,
                      ease: "easeOut"
                    }}
                  />
                ))}
              </div>
            )}

            {/* 主要内容 */}
            <motion.div
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <div className="text-4xl mb-4">
                {type === 'success' && '🎉'}
                {type === 'error' && '💪'}
                {type === 'encouragement' && '⭐'}
                {type === 'milestone' && '🏆'}
                {type === 'hint' && '💡'}
              </div>
              
              <p className="text-lg font-bold mb-2">
                {displayMessage}
              </p>
              
              {type === 'milestone' && userProgress && (
                <div className="text-sm opacity-90">
                  总分: {userProgress.totalScore} | 连续: {userProgress.learningStreak}天
                </div>
              )}
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// 游戏转场动画组件
interface GameTransitionProps {
  isVisible: boolean;
  fromGame?: string;
  toGame?: string;
  onComplete?: () => void;
}

export const EnhancedGameTransition: React.FC<GameTransitionProps> = ({
  isVisible,
  fromGame,
  toGame,
  onComplete
}) => {
  const [stage, setStage] = useState<'fadeOut' | 'loading' | 'fadeIn'>('fadeOut');

  useEffect(() => {
    if (isVisible) {
      const timer1 = setTimeout(() => setStage('loading'), 300);
      const timer2 = setTimeout(() => setStage('fadeIn'), 1000);
      const timer3 = setTimeout(() => {
        onComplete?.();
      }, 1500);

      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
        clearTimeout(timer3);
      };
    }
  }, [isVisible, onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 bg-gradient-to-br from-purple-600 via-blue-600 to-teal-600 flex items-center justify-center z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* 装饰性背景动画 */}
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 bg-white rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  y: [0, -100, 0],
                  opacity: [0, 1, 0],
                  scale: [0, 1, 0]
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  delay: Math.random() * 2,
                  ease: "easeInOut"
                }}
              />
            ))}
          </div>

          {/* 主要转场内容 */}
          <div className="text-center text-white z-10">
            <AnimatePresence mode="wait">
              {stage === 'fadeOut' && fromGame && (
                <motion.div
                  key="fadeOut"
                  initial={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.3 }}
                >
                  <h2 className="text-2xl font-bold mb-4">离开 {fromGame}</h2>
                  <div className="text-lg">保存进度中...</div>
                </motion.div>
              )}

              {stage === 'loading' && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <motion.div
                    className="w-16 h-16 border-4 border-white border-t-transparent rounded-full mx-auto mb-6"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  />
                  <div className="text-xl font-bold">准备游戏中...</div>
                </motion.div>
              )}

              {stage === 'fadeIn' && toGame && (
                <motion.div
                  key="fadeIn"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, ease: "backOut" }}
                >
                  <motion.div
                    className="text-6xl mb-4"
                    animate={{ 
                      rotate: [0, 10, -10, 0],
                      scale: [1, 1.1, 1]
                    }}
                    transition={{ duration: 0.6 }}
                  >
                    🎮
                  </motion.div>
                  <h2 className="text-3xl font-bold mb-2">欢迎来到</h2>
                  <h1 className="text-4xl font-bold text-yellow-300">{toGame}</h1>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// 个性化成就动画
interface AchievementAnimationProps {
  achievement: {
    id: string;
    title: string;
    description: string;
    icon: string;
    rarity: 'common' | 'rare' | 'epic' | 'legendary';
  };
  onComplete?: () => void;
}

export const AchievementAnimation: React.FC<AchievementAnimationProps> = ({
  achievement,
  onComplete
}) => {
  const [isVisible, setIsVisible] = useState(true);

  const rarityColors = {
    common: 'from-gray-400 to-gray-600',
    rare: 'from-blue-400 to-blue-600',
    epic: 'from-purple-500 to-pink-600',
    legendary: 'from-yellow-400 to-orange-600'
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(() => onComplete?.(), 500);
    }, 3000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 flex items-center justify-center z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className={`relative p-8 rounded-3xl shadow-2xl text-center max-w-md mx-4 bg-gradient-to-br ${rarityColors[achievement.rarity]} text-white`}
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 180 }}
            transition={{ 
              type: "spring", 
              stiffness: 200, 
              damping: 15,
              duration: 0.8
            }}
          >
            {/* 光芒效果 */}
            <motion.div
              className="absolute inset-0 rounded-3xl"
              style={{
                background: `radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%)`
              }}
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.5, 0.8, 0.5]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />

            <motion.div
              className="text-6xl mb-4"
              animate={{ 
                y: [0, -10, 0],
                rotate: [0, 5, -5, 0]
              }}
              transition={{ 
                duration: 1, 
                repeat: Infinity,
                repeatType: "reverse"
              }}
            >
              {achievement.icon}
            </motion.div>

            <motion.h2 
              className="text-2xl font-bold mb-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              🎉 新成就解锁！
            </motion.h2>

            <motion.h3 
              className="text-xl font-semibold mb-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              {achievement.title}
            </motion.h3>

            <motion.p 
              className="text-sm opacity-90"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              {achievement.description}
            </motion.p>

            <motion.div
              className="absolute -top-2 -right-2 bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full text-xs font-bold"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.9, type: "spring" }}
            >
              {achievement.rarity.toUpperCase()}
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};