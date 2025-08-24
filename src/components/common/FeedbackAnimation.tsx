import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface FeedbackAnimationProps {
  show: boolean;
  type: 'success' | 'error' | 'encouragement';
  message?: string;
  onComplete?: () => void;
}

const FeedbackAnimation: React.FC<FeedbackAnimationProps> = ({ 
  show, 
  type, 
  message,
  onComplete 
}) => {
  const getIcon = () => {
    switch (type) {
      case 'success':
        return '🎉';
      case 'error':
        return '😅';
      case 'encouragement':
        return '🌟';
      default:
        return '👍';
    }
  };

  const getColor = () => {
    switch (type) {
      case 'success':
        return 'from-green-400 to-green-600';
      case 'error':
        return 'from-red-400 to-red-600';
      case 'encouragement':
        return 'from-yellow-400 to-orange-500';
      default:
        return 'from-blue-400 to-blue-600';
    }
  };

  const getMessage = () => {
    if (message) return message;
    
    switch (type) {
      case 'success':
        return '太棒了！';
      case 'error':
        return '再试试看！';
      case 'encouragement':
        return '继续加油！';
      default:
        return '很好！';
    }
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            className={`bg-gradient-to-r ${getColor()} text-white px-8 py-6 rounded-3xl shadow-2xl text-center`}
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 180 }}
            transition={{ 
              type: "spring", 
              stiffness: 200, 
              damping: 20,
              duration: 0.6 
            }}
            onAnimationComplete={() => {
              if (onComplete) {
                setTimeout(onComplete, 1500); // 显示1.5秒后触发回调
              }
            }}
          >
            <motion.div
              className="text-6xl mb-4"
              animate={{ 
                scale: [1, 1.2, 1],
                rotate: [0, -10, 10, 0]
              }}
              transition={{ 
                duration: 0.6,
                repeat: type === 'encouragement' ? 2 : 1,
                ease: "easeInOut"
              }}
            >
              {getIcon()}
            </motion.div>
            
            <motion.h2
              className="text-2xl font-bold mb-2"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              {getMessage()}
            </motion.h2>
            
            {type === 'success' && (
              <motion.div
                className="text-lg opacity-90"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                +10 分
              </motion.div>
            )}
            
            {/* 粒子效果 */}
            {type === 'success' && (
              <div className="absolute inset-0 pointer-events-none">
                {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-3 h-3 bg-yellow-300 rounded-full"
                    style={{
                      left: `${50 + Math.cos(i * 60 * Math.PI / 180) * 30}%`,
                      top: `${50 + Math.sin(i * 60 * Math.PI / 180) * 30}%`,
                    }}
                    animate={{
                      scale: [0, 1, 0],
                      opacity: [0, 1, 0],
                      x: [0, Math.cos(i * 60 * Math.PI / 180) * 50],
                      y: [0, Math.sin(i * 60 * Math.PI / 180) * 50],
                    }}
                    transition={{
                      duration: 1,
                      delay: 0.3 + i * 0.1,
                      ease: "easeOut"
                    }}
                  />
                ))}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FeedbackAnimation;