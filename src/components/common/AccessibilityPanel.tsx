import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAccessibility } from '../../hooks/useAccessibility';

interface AccessibilityPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

type Tab = 'display' | 'navigation' | 'audio';

const AccessibilityPanel: React.FC<AccessibilityPanelProps> = ({ isOpen, onClose }) => {
  const { settings, updateSettings } = useAccessibility();
  const [activeTab, setActiveTab] = useState<Tab>('display');

  const tabs = [
    { id: 'display', label: '显示', icon: '👁️' },
    { id: 'navigation', label: '导航', icon: '🧭' },
    { id: 'audio', label: '音频', icon: '🔊' }
  ];

  const handleSettingChange = (key: keyof typeof settings, value: any) => {
    updateSettings({ [key]: value });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 背景遮罩 */}
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          
          {/* 设置面板 */}
          <motion.div
            className="fixed right-4 top-4 bottom-4 w-80 bg-white rounded-2xl shadow-2xl z-50 overflow-hidden"
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            role="dialog"
            aria-labelledby="accessibility-title"
            aria-describedby="accessibility-description"
          >
            {/* 头部 */}
            <div className="bg-blue-500 text-white p-4">
              <div className="flex items-center justify-between">
                <h2 id="accessibility-title" className="text-lg font-bold">
                  🛠️ 无障碍设置
                </h2>
                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-full bg-white bg-opacity-20 flex items-center justify-center hover:bg-opacity-30 transition-colors"
                  aria-label="关闭无障碍设置面板"
                >
                  ✕
                </button>
              </div>
              <p id="accessibility-description" className="text-sm mt-2 opacity-90">
                调整应用设置以获得更好的使用体验
              </p>
            </div>

            {/* 标签页 */}
            <div className="flex border-b border-gray-200">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as Tab)}
                  className={`flex-1 p-3 text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                      : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                  }`}
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  aria-controls={`panel-${tab.id}`}
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>{tab.icon}</span>
                    <span>{tab.label}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* 设置内容 */}
            <div className="p-4 h-full overflow-y-auto">
              <AnimatePresence mode="wait">
                {/* 显示设置 */}
                {activeTab === 'display' && (
                  <motion.div
                    key="display"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    role="tabpanel"
                    id="panel-display"
                    aria-labelledby="tab-display"
                  >
                    <div className="space-y-6">
                      {/* 字体大小 */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                          字体大小
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {(['small', 'medium', 'large', 'extra-large'] as const).map((size) => (
                            <button
                              key={size}
                              onClick={() => handleSettingChange('fontSize', size)}
                              className={`p-3 rounded-lg border text-center transition-colors ${
                                settings.fontSize === size
                                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                                  : 'border-gray-300 hover:border-gray-400'
                              }`}
                              aria-pressed={settings.fontSize === size}
                            >
                              <div className={`font-bold ${
                                size === 'small' ? 'text-xs' :
                                size === 'medium' ? 'text-sm' :
                                size === 'large' ? 'text-base' : 'text-lg'
                              }`}>
                                Aa
                              </div>
                              <div className="text-xs text-gray-600 mt-1">
                                {size === 'small' ? '小' :
                                 size === 'medium' ? '中' :
                                 size === 'large' ? '大' : '特大'}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* 高对比度 */}
                      <div className="flex items-center justify-between">
                        <div>
                          <label className="text-sm font-medium text-gray-700">
                            高对比度模式
                          </label>
                          <p className="text-xs text-gray-500 mt-1">
                            增强文字和背景的对比度
                          </p>
                        </div>
                        <button
                          onClick={() => handleSettingChange('enableHighContrast', !settings.enableHighContrast)}
                          className={`relative w-12 h-6 rounded-full transition-colors ${
                            settings.enableHighContrast ? 'bg-blue-500' : 'bg-gray-300'
                          }`}
                          role="switch"
                          aria-checked={settings.enableHighContrast}
                          aria-label="切换高对比度模式"
                        >
                          <div className={`absolute w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                            settings.enableHighContrast ? 'translate-x-6' : 'translate-x-0.5'
                          } top-0.5`} />
                        </button>
                      </div>

                      {/* 减少动画 */}
                      <div className="flex items-center justify-between">
                        <div>
                          <label className="text-sm font-medium text-gray-700">
                            减少动画效果
                          </label>
                          <p className="text-xs text-gray-500 mt-1">
                            降低动画强度，减少眩晕感
                          </p>
                        </div>
                        <button
                          onClick={() => handleSettingChange('reducedMotion', !settings.reducedMotion)}
                          className={`relative w-12 h-6 rounded-full transition-colors ${
                            settings.reducedMotion ? 'bg-blue-500' : 'bg-gray-300'
                          }`}
                          role="switch"
                          aria-checked={settings.reducedMotion}
                          aria-label="切换减少动画模式"
                        >
                          <div className={`absolute w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                            settings.reducedMotion ? 'translate-x-6' : 'translate-x-0.5'
                          } top-0.5`} />
                        </button>
                      </div>

                      {/* 焦点指示器 */}
                      <div className="flex items-center justify-between">
                        <div>
                          <label className="text-sm font-medium text-gray-700">
                            焦点指示器
                          </label>
                          <p className="text-xs text-gray-500 mt-1">
                            显示当前聚焦的元素
                          </p>
                        </div>
                        <button
                          onClick={() => handleSettingChange('enableFocusIndicator', !settings.enableFocusIndicator)}
                          className={`relative w-12 h-6 rounded-full transition-colors ${
                            settings.enableFocusIndicator ? 'bg-blue-500' : 'bg-gray-300'
                          }`}
                          role="switch"
                          aria-checked={settings.enableFocusIndicator}
                          aria-label="切换焦点指示器"
                        >
                          <div className={`absolute w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                            settings.enableFocusIndicator ? 'translate-x-6' : 'translate-x-0.5'
                          } top-0.5`} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 导航设置 */}
                {activeTab === 'navigation' && (
                  <motion.div
                    key="navigation"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    role="tabpanel"
                    id="panel-navigation"
                    aria-labelledby="tab-navigation"
                  >
                    <div className="space-y-6">
                      {/* 键盘导航 */}
                      <div className="flex items-center justify-between">
                        <div>
                          <label className="text-sm font-medium text-gray-700">
                            键盘导航
                          </label>
                          <p className="text-xs text-gray-500 mt-1">
                            使用Tab键和方向键导航
                          </p>
                        </div>
                        <button
                          onClick={() => handleSettingChange('enableKeyboardNavigation', !settings.enableKeyboardNavigation)}
                          className={`relative w-12 h-6 rounded-full transition-colors ${
                            settings.enableKeyboardNavigation ? 'bg-blue-500' : 'bg-gray-300'
                          }`}
                          role="switch"
                          aria-checked={settings.enableKeyboardNavigation}
                          aria-label="切换键盘导航"
                        >
                          <div className={`absolute w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                            settings.enableKeyboardNavigation ? 'translate-x-6' : 'translate-x-0.5'
                          } top-0.5`} />
                        </button>
                      </div>

                      {/* 语音提示 */}
                      <div className="flex items-center justify-between">
                        <div>
                          <label className="text-sm font-medium text-gray-700">
                            语音提示
                          </label>
                          <p className="text-xs text-gray-500 mt-1">
                            重要操作的语音反馈
                          </p>
                        </div>
                        <button
                          onClick={() => handleSettingChange('enableVoiceAnnouncements', !settings.enableVoiceAnnouncements)}
                          className={`relative w-12 h-6 rounded-full transition-colors ${
                            settings.enableVoiceAnnouncements ? 'bg-blue-500' : 'bg-gray-300'
                          }`}
                          role="switch"
                          aria-checked={settings.enableVoiceAnnouncements}
                          aria-label="切换语音提示"
                        >
                          <div className={`absolute w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                            settings.enableVoiceAnnouncements ? 'translate-x-6' : 'translate-x-0.5'
                          } top-0.5`} />
                        </button>
                      </div>

                      {/* 导航提示 */}
                      <div>
                        <h3 className="text-sm font-medium text-gray-700 mb-3">
                          导航快捷键
                        </h3>
                        <div className="space-y-2 text-xs text-gray-600">
                          <div className="flex justify-between">
                            <span>切换游戏模式:</span>
                            <kbd className="px-2 py-1 bg-gray-100 rounded">Tab</kbd>
                          </div>
                          <div className="flex justify-between">
                            <span>选择字符:</span>
                            <kbd className="px-2 py-1 bg-gray-100 rounded">←→</kbd>
                          </div>
                          <div className="flex justify-between">
                            <span>确认选择:</span>
                            <kbd className="px-2 py-1 bg-gray-100 rounded">Enter</kbd>
                          </div>
                          <div className="flex justify-between">
                            <span>播放音频:</span>
                            <kbd className="px-2 py-1 bg-gray-100 rounded">Space</kbd>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 音频设置 */}
                {activeTab === 'audio' && (
                  <motion.div
                    key="audio"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    role="tabpanel"
                    id="panel-audio"
                    aria-labelledby="tab-audio"
                  >
                    <div className="space-y-6">
                      {/* 音频反馈 */}
                      <div className="flex items-center justify-between">
                        <div>
                          <label className="text-sm font-medium text-gray-700">
                            音频反馈
                          </label>
                          <p className="text-xs text-gray-500 mt-1">
                            操作成功或失败的音效提示
                          </p>
                        </div>
                        <button
                          onClick={() => handleSettingChange('enableAudioFeedback', !settings.enableAudioFeedback)}
                          className={`relative w-12 h-6 rounded-full transition-colors ${
                            settings.enableAudioFeedback ? 'bg-blue-500' : 'bg-gray-300'
                          }`}
                          role="switch"
                          aria-checked={settings.enableAudioFeedback}
                          aria-label="切换音频反馈"
                        >
                          <div className={`absolute w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                            settings.enableAudioFeedback ? 'translate-x-6' : 'translate-x-0.5'
                          } top-0.5`} />
                        </button>
                      </div>

                      {/* 自动播放 */}
                      <div className="flex items-center justify-between">
                        <div>
                          <label className="text-sm font-medium text-gray-700">
                            自动播放发音
                          </label>
                          <p className="text-xs text-gray-500 mt-1">
                            显示字符时自动播放发音
                          </p>
                        </div>
                        <button
                          onClick={() => handleSettingChange('autoplayAudio', !settings.autoplayAudio)}
                          className={`relative w-12 h-6 rounded-full transition-colors ${
                            settings.autoplayAudio ? 'bg-blue-500' : 'bg-gray-300'
                          }`}
                          role="switch"
                          aria-checked={settings.autoplayAudio}
                          aria-label="切换自动播放"
                        >
                          <div className={`absolute w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                            settings.autoplayAudio ? 'translate-x-6' : 'translate-x-0.5'
                          } top-0.5`} />
                        </button>
                      </div>

                      {/* 音量控制 */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                          音量控制
                        </label>
                        <div className="space-y-3">
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-gray-600 w-12">静音</span>
                            <input
                              type="range"
                              min="0"
                              max="100"
                              step="10"
                              value={settings.audioVolume}
                              onChange={(e) => handleSettingChange('audioVolume', parseInt(e.target.value))}
                              className="flex-1"
                              aria-label="音量调节"
                            />
                            <span className="text-xs text-gray-600 w-12">最大</span>
                          </div>
                          <div className="text-center text-sm text-gray-600">
                            当前音量: {settings.audioVolume}%
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default AccessibilityPanel;