import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface MobileGameContainerProps {
  children: React.ReactNode;
  title: string;
  onExit: () => void;
  currentStep?: number;
  totalSteps?: number;
  score?: number;
  showProgress?: boolean;
}

const MobileGameContainer: React.FC<MobileGameContainerProps> = ({
  children,
  title,
  onExit,
  currentStep = 1,
  totalSteps = 1,
  score = 0,
  showProgress = true
}) => {
  const [isLandscape, setIsLandscape] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [vibrationSupported, setVibrationSupported] = useState(false);

  useEffect(() => {
    // 检测方向
    const checkOrientation = () => {
      setIsLandscape(window.innerWidth > window.innerHeight);
    };

    // 检测震动支持
    setVibrationSupported('vibrate' in navigator);

    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);

    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, []);

  const handleExitClick = () => {
    if (vibrationSupported) {
      navigator.vibrate(50);
    }
    setShowExitConfirm(true);
  };

  const confirmExit = () => {
    if (vibrationSupported) {
      navigator.vibrate([100, 50, 100]);
    }
    onExit();
  };

  const cancelExit = () => {
    if (vibrationSupported) {
      navigator.vibrate(30);
    }
    setShowExitConfirm(false);
  };

  return (
    <div 
      className={`min-h-screen bg-gradient-to-br from-blue-400 via-purple-500 to-pink-400 ${
        isLandscape ? 'p-2' : 'p-4'
      } safe-area-top safe-area-bottom`}
    >
      <div className="max-w-4xl mx-auto h-full flex flex-col">
        {/* 头部 */}
        <motion.div 
          className={`flex justify-between items-center ${
            isLandscape ? 'mb-2' : 'mb-6'
          } game-header`}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <button
            onClick={handleExitClick}
            className="bg-white bg-opacity-20 text-white px-4 py-2 rounded-xl hover:bg-opacity-30 transition-all flex items-center space-x-2 touch-target touch-feedback no-tap-highlight"
          >
            <span>←</span>
            <span>退出</span>
          </button>
          
          <div className="text-center flex-1 mx-4">
            <div className={`text-white font-bold ${
              isLandscape ? 'text-base' : 'text-lg'
            }`}>
              {title}
            </div>
            {showProgress && (
              <div className={`text-white opacity-80 ${
                isLandscape ? 'text-xs' : 'text-sm'
              }`}>
                {currentStep}/{totalSteps} • 得分: {score}
              </div>
            )}
          </div>
          
          <div className="w-16"></div>
        </motion.div>

        {/* 进度条 */}
        {showProgress && (
          <motion.div 
            className={`bg-white bg-opacity-20 rounded-full h-1.5 ${
              isLandscape ? 'mb-4' : 'mb-8'
            }`}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              className="bg-white rounded-full h-full"
              initial={{ width: 0 }}
              animate={{ width: `${(currentStep / totalSteps) * 100}%` }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
            />
          </motion.div>
        )}

        {/* 游戏内容 */}
        <motion.div 
          className="flex-1 game-container"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          {children}
        </motion.div>
      </div>

      {/* 退出确认对话框 */}
      <AnimatePresence>
        {showExitConfirm && (
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white rounded-2xl p-6 max-w-sm w-full"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", damping: 20, stiffness: 300 }}
            >
              <h3 className="text-lg font-bold text-gray-800 mb-4 text-center">
                确认退出游戏？
              </h3>
              <p className="text-gray-600 mb-6 text-center text-sm">
                当前进度将会保存
              </p>
              
              <div className="flex gap-3">
                <button
                  onClick={cancelExit}
                  className="flex-1 bg-gray-200 text-gray-800 py-3 px-4 rounded-xl font-bold touch-target touch-feedback no-tap-highlight"
                >
                  继续游戏
                </button>
                <button
                  onClick={confirmExit}
                  className="flex-1 bg-red-500 text-white py-3 px-4 rounded-xl font-bold touch-target touch-feedback no-tap-highlight"
                >
                  退出
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MobileGameContainer;