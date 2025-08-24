import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface PWAInstallPromptProps {
  onInstall?: () => void;
  onDismiss?: () => void;
}

const PWAInstallPrompt: React.FC<PWAInstallPromptProps> = ({ onInstall, onDismiss }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // 检测是否为 iOS
    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    setIsIOS(iOS);

    // 检测是否已经在独立模式运行
    const standalone = window.matchMedia('(display-mode: standalone)').matches;
    setIsStandalone(standalone);

    // 检测是否已经安装
    if (standalone || (window as any).navigator.standalone) {
      setIsInstalled(true);
      return;
    }

    // 监听安装提示事件
    const handleBeforeInstallPrompt = (e: Event) => {
      console.log('PWA安装提示事件触发');
      e.preventDefault();
      setDeferredPrompt(e);
      
      // 延迟显示安装提示（用户使用应用一段时间后）
      setTimeout(() => {
        setShowInstallPrompt(true);
      }, 10000); // 10秒后显示
    };

    // 监听应用安装事件
    const handleAppInstalled = () => {
      console.log('PWA已安装');
      setIsInstalled(true);
      setShowInstallPrompt(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      console.log('安装提示不可用');
      return;
    }

    try {
      // 显示安装提示
      deferredPrompt.prompt();
      
      // 等待用户响应
      const { outcome } = await deferredPrompt.userChoice;
      
      if (outcome === 'accepted') {
        console.log('用户接受了安装提示');
        onInstall?.();
      } else {
        console.log('用户拒绝了安装提示');
        onDismiss?.();
      }
      
      // 清理
      setDeferredPrompt(null);
      setShowInstallPrompt(false);
    } catch (error) {
      console.error('安装过程中出错:', error);
    }
  };

  const handleDismiss = () => {
    setShowInstallPrompt(false);
    onDismiss?.();
    
    // 24小时后再次显示
    localStorage.setItem('pwa-install-dismissed', Date.now().toString());
  };

  // 检查是否最近被拒绝过
  const wasRecentlyDismissed = () => {
    const dismissedTime = localStorage.getItem('pwa-install-dismissed');
    if (!dismissedTime) return false;
    
    const now = Date.now();
    const dismissedAt = parseInt(dismissedTime);
    const dayInMs = 24 * 60 * 60 * 1000;
    
    return (now - dismissedAt) < dayInMs;
  };

  // 如果已安装、最近被拒绝过、或者在独立模式下运行，不显示提示
  if (isInstalled || isStandalone || wasRecentlyDismissed()) {
    return null;
  }

  return (
    <>
      {/* Android/Chrome 安装提示 */}
      <AnimatePresence>
        {showInstallPrompt && deferredPrompt && (
          <motion.div
            className="fixed bottom-20 left-4 right-4 z-50"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
          >
            <div className="bg-white rounded-2xl shadow-2xl p-4 border border-gray-200">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white text-2xl">
                    📱
                  </div>
                </div>
                
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 text-lg mb-1">
                    安装中文学习应用
                  </h3>
                  <p className="text-gray-600 text-sm mb-3">
                    安装到主屏幕，随时随地学习汉字！
                  </p>
                  
                  <div className="flex space-x-2">
                    <button
                      onClick={handleInstallClick}
                      className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors touch-manipulation"
                    >
                      安装应用
                    </button>
                    <button
                      onClick={handleDismiss}
                      className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors touch-manipulation"
                    >
                      稍后提醒
                    </button>
                  </div>
                </div>
                
                <button
                  onClick={handleDismiss}
                  className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors touch-manipulation p-1"
                >
                  ✕
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* iOS Safari 安装提示 */}
      <AnimatePresence>
        {showInstallPrompt && isIOS && !isStandalone && (
          <motion.div
            className="fixed bottom-20 left-4 right-4 z-50"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
          >
            <div className="bg-white rounded-2xl shadow-2xl p-4 border border-gray-200">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white text-3xl mx-auto mb-3">
                  📱
                </div>
                
                <h3 className="font-bold text-gray-900 text-lg mb-2">
                  添加到主屏幕
                </h3>
                
                <p className="text-gray-600 text-sm mb-4">
                  点击 Safari 底部的 <span className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">分享</span> 按钮，
                  然后选择"添加到主屏幕"
                </p>
                
                <div className="flex items-center justify-center space-x-4 mb-4">
                  <div className="text-2xl">📤</div>
                  <div className="text-gray-400">→</div>
                  <div className="text-2xl">➕</div>
                  <div className="text-gray-400">→</div>
                  <div className="text-2xl">🏠</div>
                </div>
                
                <button
                  onClick={handleDismiss}
                  className="bg-gray-100 text-gray-700 px-6 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors touch-manipulation"
                >
                  我知道了
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default PWAInstallPrompt;