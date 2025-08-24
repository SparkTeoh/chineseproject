import React, { useState, useEffect, useRef, useCallback } from 'react';

export interface AccessibilityConfig {
  enableKeyboardNavigation: boolean;
  enableScreenReader: boolean;
  enableHighContrast: boolean;
  enableFocusIndicator: boolean;
  enableVoiceAnnouncements: boolean;
  enableAudioFeedback: boolean;
  fontSize: 'small' | 'medium' | 'large' | 'extra-large';
  reducedMotion: boolean;
  autoplayAudio: boolean;
  audioVolume: number;
}

const DEFAULT_SETTINGS: AccessibilityConfig = {
  enableKeyboardNavigation: true,
  enableScreenReader: true,
  enableHighContrast: false,
  enableFocusIndicator: true,
  enableVoiceAnnouncements: true,
  enableAudioFeedback: true,
  fontSize: 'medium',
  reducedMotion: false,
  autoplayAudio: false,
  audioVolume: 70
};

// 键盘导航Hook
export const useKeyboardNavigation = () => {
  const [currentFocusIndex, setCurrentFocusIndex] = useState(0);
  const focusableElementsRef = useRef<HTMLElement[]>([]);

  const updateFocusableElements = useCallback(() => {
    const focusableElements = Array.from(
      document.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ) as HTMLElement[];
    
    focusableElementsRef.current = focusableElements;
  }, []);

  const navigateToIndex = useCallback((index: number) => {
    const elements = focusableElementsRef.current;
    if (elements.length === 0) return;

    const targetIndex = Math.max(0, Math.min(index, elements.length - 1));
    setCurrentFocusIndex(targetIndex);
    elements[targetIndex]?.focus();
  }, []);

  const navigateNext = useCallback(() => {
    navigateToIndex(currentFocusIndex + 1);
  }, [currentFocusIndex, navigateToIndex]);

  const navigatePrevious = useCallback(() => {
    navigateToIndex(currentFocusIndex - 1);
  }, [currentFocusIndex, navigateToIndex]);

  useEffect(() => {
    updateFocusableElements();
    
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'Tab':
          updateFocusableElements();
          break;
        case 'ArrowRight':
        case 'ArrowDown':
          if (e.target && (e.target as HTMLElement).matches('.navigation-group *')) {
            e.preventDefault();
            navigateNext();
          }
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          if (e.target && (e.target as HTMLElement).matches('.navigation-group *')) {
            e.preventDefault();
            navigatePrevious();
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [navigateNext, navigatePrevious, updateFocusableElements]);

  return {
    currentFocusIndex,
    navigateNext,
    navigatePrevious,
    navigateToIndex,
    updateFocusableElements
  };
};

// 屏幕阅读器支持Hook
export const useScreenReader = () => {
  const [isScreenReaderActive, setIsScreenReaderActive] = useState(false);
  const announcementRef = useRef<HTMLDivElement>(null);

  const announce = useCallback((message: string, priority: 'polite' | 'assertive' = 'polite') => {
    if (announcementRef.current) {
      announcementRef.current.setAttribute('aria-live', priority);
      announcementRef.current.textContent = message;
      
      // 清除消息以便重复播报
      setTimeout(() => {
        if (announcementRef.current) {
          announcementRef.current.textContent = '';
        }
      }, 1000);
    }
  }, []);

  useEffect(() => {
    // 检测屏幕阅读器
    const detectScreenReader = () => {
      setIsScreenReaderActive(
        'speechSynthesis' in window || 
        navigator.userAgent.includes('NVDA') || 
        navigator.userAgent.includes('JAWS') || 
        navigator.userAgent.includes('VoiceOver')
      );
    };

    detectScreenReader();
  }, []);

  const AnnouncementRegion = () => {
    return React.createElement('div', {
      ref: announcementRef,
      'aria-live': 'polite',
      'aria-atomic': 'true',
      className: 'sr-only'
    });
  };

  return {
    isScreenReaderActive,
    announce,
    AnnouncementRegion
  };
};

// 焦点管理Hook
export const useFocusManagement = () => {
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const focusTrapRef = useRef<HTMLElement | null>(null);

  const saveFocus = useCallback(() => {
    previousFocusRef.current = document.activeElement as HTMLElement;
  }, []);

  const restoreFocus = useCallback(() => {
    if (previousFocusRef.current) {
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
  }, []);

  const trapFocus = useCallback((element: HTMLElement) => {
    focusTrapRef.current = element;
    
    const focusableElements = element.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    element.addEventListener('keydown', handleTabKey);
    firstElement?.focus();

    return () => {
      element.removeEventListener('keydown', handleTabKey);
      focusTrapRef.current = null;
    };
  }, []);

  return {
    saveFocus,
    restoreFocus,
    trapFocus
  };
};

// 高对比度模式Hook
export const useHighContrast = () => {
  const [isHighContrast, setIsHighContrast] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-contrast: high)');
    setIsHighContrast(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setIsHighContrast(e.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const toggleHighContrast = () => {
    setIsHighContrast(prev => {
      const newValue = !prev;
      document.documentElement.classList.toggle('high-contrast', newValue);
      return newValue;
    });
  };

  return {
    isHighContrast,
    toggleHighContrast
  };
};

// 字体大小控制Hook
export const useFontSize = () => {
  const [fontSize, setFontSize] = useState<'small' | 'medium' | 'large' | 'extra-large'>('medium');

  useEffect(() => {
    const savedFontSize = localStorage.getItem('fontSize') as typeof fontSize;
    if (savedFontSize) {
      setFontSize(savedFontSize);
      document.documentElement.className = document.documentElement.className
        .replace(/font-size-\w+/g, '') + ` font-size-${savedFontSize}`;
    }
  }, []);

  const changeFontSize = (newSize: typeof fontSize) => {
    setFontSize(newSize);
    localStorage.setItem('fontSize', newSize);
    
    // 更新CSS类
    document.documentElement.className = document.documentElement.className
      .replace(/font-size-\w+/g, '') + ` font-size-${newSize}`;
  };

  return {
    fontSize,
    changeFontSize
  };
};

// 减少动画Hook
export const useReducedMotion = () => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return prefersReducedMotion;
};

// 无障碍设置管理Hook
export const useAccessibilitySettings = () => {
  const [settings, setSettings] = useState<AccessibilityConfig>({
    enableKeyboardNavigation: true,
    enableScreenReader: true,
    enableHighContrast: false,
    enableFocusIndicator: true,
    enableVoiceAnnouncements: true,
    enableAudioFeedback: true,
    fontSize: 'medium',
    reducedMotion: false,
    autoplayAudio: false,
    audioVolume: 70
  });

  const { isHighContrast, toggleHighContrast } = useHighContrast();
  const { fontSize, changeFontSize } = useFontSize();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    // 从localStorage加载设置
    const savedSettings = localStorage.getItem('accessibilitySettings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  }, []);

  useEffect(() => {
    // 自动检测用户偏好
    setSettings(prev => ({
      ...prev,
      enableHighContrast: isHighContrast,
      fontSize,
      reducedMotion: prefersReducedMotion
    }));
  }, [isHighContrast, fontSize, prefersReducedMotion]);

  const updateSetting = <K extends keyof AccessibilityConfig>(
    key: K,
    value: AccessibilityConfig[K]
  ) => {
    setSettings(prev => {
      const newSettings = { ...prev, [key]: value };
      localStorage.setItem('accessibilitySettings', JSON.stringify(newSettings));
      return newSettings;
    });

    // 执行相应的操作
    if (key === 'enableHighContrast' && value !== isHighContrast) {
      toggleHighContrast();
    } else if (key === 'fontSize' && value !== fontSize) {
      changeFontSize(value as typeof fontSize);
    }
  };

  return {
    settings,
    updateSetting
  };
};

// 主要的无障碍功能Hook
export const useAccessibility = () => {
  const [settings, setSettings] = useState<AccessibilityConfig>(DEFAULT_SETTINGS);
  const { announce, AnnouncementRegion } = useScreenReader();
  const { saveFocus, restoreFocus, trapFocus } = useFocusManagement();
  const keyboardNavigation = useKeyboardNavigation();

  // 加载设置
  useEffect(() => {
    const savedSettings = localStorage.getItem('accessibility-settings');
    if (savedSettings) {
      try {
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(savedSettings) });
      } catch (error) {
        console.warn('无法加载无障碍设置:', error);
      }
    }
  }, []);

  // 保存设置
  const updateSettings = useCallback((newSettings: Partial<AccessibilityConfig>) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      localStorage.setItem('accessibility-settings', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // 应用设置到DOM
  useEffect(() => {
    const root = document.documentElement;
    
    // 字体大小
    root.className = root.className.replace(/font-size-\w+/g, '');
    root.classList.add(`font-size-${settings.fontSize}`);
    
    // 高对比度
    root.classList.toggle('high-contrast', settings.enableHighContrast);
    
    // 减少动画
    root.classList.toggle('reduce-motion', settings.reducedMotion);
    
    // 焦点指示器
    root.classList.toggle('focus-indicators', settings.enableFocusIndicator);
    
    // 音频音量
    const audioElements = document.querySelectorAll('audio, video');
    audioElements.forEach(el => {
      (el as HTMLMediaElement).volume = settings.audioVolume / 100;
    });
  }, [settings]);

  // 音频反馈
  const playFeedbackSound = useCallback((type: 'success' | 'error' | 'click') => {
    if (!settings.enableAudioFeedback) return;
    
    // 这里可以播放不同的音效
    const frequencies = {
      success: 800,
      error: 400,
      click: 600
    };
    
    // 使用Web Audio API播放简单音效
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(frequencies[type], audioContext.currentTime);
      gainNode.gain.setValueAtTime(settings.audioVolume / 100 * 0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.2);
    } catch (error) {
      console.warn('音频反馈播放失败:', error);
    }
  }, [settings.enableAudioFeedback, settings.audioVolume]);

  // 语音播报
  const speak = useCallback((text: string, priority: 'polite' | 'assertive' = 'polite') => {
    if (!settings.enableVoiceAnnouncements) return;
    
    // 使用屏幕阅读器播报
    announce(text, priority);
    
    // 使用语音合成播报
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.volume = settings.audioVolume / 100;
      utterance.lang = 'zh-CN';
      speechSynthesis.speak(utterance);
    }
  }, [settings.enableVoiceAnnouncements, settings.audioVolume, announce]);

  return {
    settings,
    updateSettings,
    announce: speak,
    playFeedbackSound,
    saveFocus,
    restoreFocus,
    trapFocus,
    keyboardNavigation,
    AnnouncementRegion
  };
};

export default useAccessibility;