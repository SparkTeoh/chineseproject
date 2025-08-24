import { useState, useEffect, useCallback, useRef } from 'react';

// 触摸手势类型
export type GestureType = 'tap' | 'longPress' | 'swipeLeft' | 'swipeRight' | 'swipeUp' | 'swipeDown';

// 设备信息接口
interface DeviceInfo {
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  supportsTouch: boolean;
  supportsHaptic: boolean;
  screenSize: 'small' | 'medium' | 'large';
  orientation: 'portrait' | 'landscape';
}

// 触摸事件数据
interface TouchEventData {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  duration: number;
  distance: number;
  element: HTMLElement;
}

// 手势配置
interface GestureConfig {
  longPressDelay: number;
  swipeThreshold: number;
  tapMaxDuration: number;
  tapMaxDistance: number;
}

// 默认手势配置
const DEFAULT_GESTURE_CONFIG: GestureConfig = {
  longPressDelay: 500,
  swipeThreshold: 50,
  tapMaxDuration: 200,
  tapMaxDistance: 10
};

export const useMobileOptimization = (config: Partial<GestureConfig> = {}) => {
  const gestureConfig = { ...DEFAULT_GESTURE_CONFIG, ...config };
  
  // 设备信息状态
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>({
    isMobile: false,
    isTablet: false,
    isDesktop: true,
    isIOS: false,
    isAndroid: false,
    supportsTouch: false,
    supportsHaptic: false,
    screenSize: 'large',
    orientation: 'landscape'
  });

  // 触摸状态
  const [isScrolling, setIsScrolling] = useState(false);
  const [touchActive, setTouchActive] = useState(false);
  
  // 触摸事件引用
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 检测设备信息
  const detectDevice = useCallback((): DeviceInfo => {
    if (typeof window === 'undefined') {
      return deviceInfo;
    }

    const userAgent = navigator.userAgent.toLowerCase();
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    // 设备类型检测
    const isMobile = /android|webos|iphone|ipod|blackberry|iemobile|opera mini/i.test(userAgent);
    const isTablet = /ipad|android.*(?!.*mobile)|tablet/i.test(userAgent);
    const isDesktop = !isMobile && !isTablet;
    
    // 操作系统检测
    const isIOS = /iphone|ipad|ipod/i.test(userAgent);
    const isAndroid = /android/i.test(userAgent);
    
    // 功能支持检测
    const supportsTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const supportsHaptic = 'vibrate' in navigator;
    
    // 屏幕尺寸分类
    let screenSize: 'small' | 'medium' | 'large' = 'large';
    if (width <= 640) screenSize = 'small';
    else if (width <= 1024) screenSize = 'medium';
    
    // 设备方向
    const orientation = height > width ? 'portrait' : 'landscape';

    return {
      isMobile,
      isTablet,
      isDesktop,
      isIOS,
      isAndroid,
      supportsTouch,
      supportsHaptic,
      screenSize,
      orientation
    };
  }, []);

  // 初始化设备检测
  useEffect(() => {
    const updateDeviceInfo = () => {
      setDeviceInfo(detectDevice());
    };

    updateDeviceInfo();
    
    // 监听屏幕方向和尺寸变化
    window.addEventListener('resize', updateDeviceInfo);
    window.addEventListener('orientationchange', updateDeviceInfo);
    
    return () => {
      window.removeEventListener('resize', updateDeviceInfo);
      window.removeEventListener('orientationchange', updateDeviceInfo);
    };
  }, [detectDevice]);

  // 触觉反馈函数
  const hapticFeedback = useCallback((pattern: number | number[] = 10) => {
    if (!deviceInfo.supportsHaptic) return false;
    
    try {
      if (Array.isArray(pattern)) {
        navigator.vibrate(pattern);
      } else {
        navigator.vibrate(pattern);
      }
      return true;
    } catch (error) {
      console.warn('触觉反馈失败:', error);
      return false;
    }
  }, [deviceInfo.supportsHaptic]);

  // 预定义的触觉反馈模式
  const hapticPatterns = {
    tap: [10],           // 轻触
    success: [50, 50, 50], // 成功
    error: [100, 100, 100, 100], // 错误
    notification: [30, 100, 30], // 通知
    longPress: [80]      // 长按
  };

  // 手势识别
  const recognizeGesture = useCallback((touchData: TouchEventData): GestureType | null => {
    const { startX, startY, endX, endY, duration, distance } = touchData;
    
    // 长按判断
    if (duration >= gestureConfig.longPressDelay && distance <= gestureConfig.tapMaxDistance) {
      return 'longPress';
    }
    
    // 轻触判断
    if (duration <= gestureConfig.tapMaxDuration && distance <= gestureConfig.tapMaxDistance) {
      return 'tap';
    }
    
    // 滑动判断
    if (distance >= gestureConfig.swipeThreshold) {
      const deltaX = endX - startX;
      const deltaY = endY - startY;
      
      // 判断主要滑动方向
      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        return deltaX > 0 ? 'swipeRight' : 'swipeLeft';
      } else {
        return deltaY > 0 ? 'swipeDown' : 'swipeUp';
      }
    }
    
    return null;
  }, [gestureConfig]);

  // 创建手势处理器
  const createGestureHandler = useCallback((
    onGesture: (gesture: GestureType, event: TouchEvent, data: TouchEventData) => void
  ) => {
    const handleTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;
      
      setTouchActive(true);
      touchStartRef.current = {
        x: touch.clientX,
        y: touch.clientY,
        time: Date.now()
      };
      
      // 设置长按定时器
      longPressTimerRef.current = setTimeout(() => {
        if (touchStartRef.current) {
          const touchData: TouchEventData = {
            startX: touchStartRef.current.x,
            startY: touchStartRef.current.y,
            endX: touchStartRef.current.x,
            endY: touchStartRef.current.y,
            duration: Date.now() - touchStartRef.current.time,
            distance: 0,
            element: event.target as HTMLElement
          };
          
          onGesture('longPress', event, touchData);
          hapticFeedback(hapticPatterns.longPress);
        }
      }, gestureConfig.longPressDelay);
    };

    const handleTouchEnd = (event: TouchEvent) => {
      if (!touchStartRef.current) return;
      
      setTouchActive(false);
      
      // 清除长按定时器
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }
      
      const touch = event.changedTouches[0];
      if (!touch) return;
      
      const endTime = Date.now();
      const touchData: TouchEventData = {
        startX: touchStartRef.current.x,
        startY: touchStartRef.current.y,
        endX: touch.clientX,
        endY: touch.clientY,
        duration: endTime - touchStartRef.current.time,
        distance: Math.sqrt(
          Math.pow(touch.clientX - touchStartRef.current.x, 2) +
          Math.pow(touch.clientY - touchStartRef.current.y, 2)
        ),
        element: event.target as HTMLElement
      };
      
      const gesture = recognizeGesture(touchData);
      if (gesture && gesture !== 'longPress') {
        onGesture(gesture, event, touchData);
        
        // 根据手势类型提供触觉反馈
        if (gesture === 'tap') {
          hapticFeedback(hapticPatterns.tap);
        }
      }
      
      touchStartRef.current = null;
    };

    const handleTouchCancel = () => {
      setTouchActive(false);
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }
      touchStartRef.current = null;
    };

    return {
      onTouchStart: handleTouchStart,
      onTouchEnd: handleTouchEnd,
      onTouchCancel: handleTouchCancel
    };
  }, [recognizeGesture, hapticFeedback, gestureConfig.longPressDelay]);

  // 滚动检测
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolling(true);
      
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
      
      scrollTimeoutRef.current = setTimeout(() => {
        setIsScrolling(false);
      }, 150);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  // 优化的点击处理器（防止双击缩放）
  const createOptimizedClickHandler = useCallback((
    onClick: (event: React.MouseEvent | React.TouchEvent) => void,
    options: { 
      preventDoubleClick?: boolean;
      hapticOnClick?: boolean;
    } = {}
  ) => {
    const { preventDoubleClick = true, hapticOnClick = true } = options;
    let lastClickTime = 0;

    return (event: React.MouseEvent | React.TouchEvent) => {
      if (preventDoubleClick) {
        const now = Date.now();
        if (now - lastClickTime < 300) {
          event.preventDefault();
          return;
        }
        lastClickTime = now;
      }

      if (hapticOnClick && deviceInfo.isMobile) {
        hapticFeedback(hapticPatterns.tap);
      }

      onClick(event);
    };
  }, [deviceInfo.isMobile, hapticFeedback]);

  // 清理函数
  useEffect(() => {
    return () => {
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
      }
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  return {
    // 设备信息
    deviceInfo,
    
    // 状态
    isScrolling,
    touchActive,
    
    // 触觉反馈
    hapticFeedback,
    hapticPatterns,
    
    // 手势处理
    createGestureHandler,
    createOptimizedClickHandler,
    
    // 工具函数
    isTouch: deviceInfo.supportsTouch,
    isMobileDevice: deviceInfo.isMobile || deviceInfo.isTablet,
    
    // 优化类名（用于CSS）
    mobileClasses: {
      base: deviceInfo.isMobile ? 'mobile' : deviceInfo.isTablet ? 'tablet' : 'desktop',
      touch: deviceInfo.supportsTouch ? 'touch-enabled' : 'no-touch',
      orientation: deviceInfo.orientation,
      size: deviceInfo.screenSize
    }
  };
};