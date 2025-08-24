import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useMobileOptimization } from '../hooks/useMobileOptimization';

// 模拟浏览器API
const mockNavigator = {
  userAgent: '',
  maxTouchPoints: 0,
  vibrate: vi.fn()
};

const mockWindow = {
  innerWidth: 1024,
  innerHeight: 768,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn()
};

// 设置全局mocks
Object.defineProperty(window, 'navigator', {
  value: mockNavigator,
  writable: true
});

Object.defineProperty(window, 'innerWidth', {
  get: () => mockWindow.innerWidth,
  configurable: true
});

Object.defineProperty(window, 'innerHeight', {
  get: () => mockWindow.innerHeight,
  configurable: true
});

describe('useMobileOptimization Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // 重置模拟对象
    mockNavigator.vibrate = vi.fn().mockReturnValue(true);
    mockWindow.addEventListener = vi.fn();
    mockWindow.removeEventListener = vi.fn();
    
    // 重置用户代理
    mockNavigator.userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';
    mockNavigator.maxTouchPoints = 0;
    mockWindow.innerWidth = 1024;
    mockWindow.innerHeight = 768;
  });

  describe('设备检测', () => {
    it('应该正确检测桌面设备', () => {
      mockNavigator.userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';
      mockNavigator.maxTouchPoints = 0;
      mockWindow.innerWidth = 1920;
      mockWindow.innerHeight = 1080;

      const { result } = renderHook(() => useMobileOptimization());

      expect(result.current.deviceInfo.isDesktop).toBe(true);
      expect(result.current.deviceInfo.isMobile).toBe(false);
      expect(result.current.deviceInfo.isTablet).toBe(false);
      expect(result.current.deviceInfo.screenSize).toBe('large');
    });

    it('应该正确检测移动设备', () => {
      mockNavigator.userAgent = 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)';
      mockNavigator.maxTouchPoints = 2;
      mockWindow.innerWidth = 375;
      mockWindow.innerHeight = 812;

      const { result } = renderHook(() => useMobileOptimization());

      expect(result.current.deviceInfo.isMobile).toBe(true);
      expect(result.current.deviceInfo.isIOS).toBe(true);
      expect(result.current.deviceInfo.supportsTouch).toBe(true);
      expect(result.current.deviceInfo.screenSize).toBe('small');
      expect(result.current.deviceInfo.orientation).toBe('portrait');
    });

    it('应该正确检测平板设备', () => {
      mockNavigator.userAgent = 'Mozilla/5.0 (iPad; CPU OS 14_0 like Mac OS X)';
      mockNavigator.maxTouchPoints = 5;
      mockWindow.innerWidth = 768;
      mockWindow.innerHeight = 1024;

      const { result } = renderHook(() => useMobileOptimization());

      expect(result.current.deviceInfo.isTablet).toBe(true);
      expect(result.current.deviceInfo.isIOS).toBe(true);
      expect(result.current.deviceInfo.screenSize).toBe('medium');
    });

    it('应该正确检测Android设备', () => {
      mockNavigator.userAgent = 'Mozilla/5.0 (Linux; Android 10; SM-G973F)';
      mockNavigator.maxTouchPoints = 2;

      const { result } = renderHook(() => useMobileOptimization());

      expect(result.current.deviceInfo.isAndroid).toBe(true);
      expect(result.current.deviceInfo.isMobile).toBe(true);
    });
  });

  describe('触觉反馈', () => {
    it('应该在支持的设备上执行触觉反馈', () => {
      mockNavigator.userAgent = 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)';
      mockNavigator.vibrate = vi.fn().mockReturnValue(true);
      
      // 模拟支持触觉反馈
      Object.defineProperty(window.navigator, 'vibrate', {
        value: mockNavigator.vibrate,
        writable: true
      });

      const { result } = renderHook(() => useMobileOptimization());

      act(() => {
        const success = result.current.hapticFeedback(50);
        expect(success).toBe(true);
        expect(mockNavigator.vibrate).toHaveBeenCalledWith(50);
      });
    });

    it('应该在不支持的设备上返回false', () => {
      mockNavigator.userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)';
      
      // 移除 vibrate 支持
      Object.defineProperty(window.navigator, 'vibrate', {
        value: undefined,
        writable: true
      });

      const { result } = renderHook(() => useMobileOptimization());

      act(() => {
        const success = result.current.hapticFeedback(50);
        expect(success).toBe(false);
      });
    });

    it('应该支持预定义的触觉模式', () => {
      const { result } = renderHook(() => useMobileOptimization());

      expect(result.current.hapticPatterns.tap).toEqual([10]);
      expect(result.current.hapticPatterns.success).toEqual([50, 50, 50]);
      expect(result.current.hapticPatterns.error).toEqual([100, 100, 100, 100]);
    });
  });

  describe('手势处理', () => {
    it('应该创建手势处理器', () => {
      const { result } = renderHook(() => useMobileOptimization());
      const mockOnGesture = vi.fn();

      const gestureHandler = result.current.createGestureHandler(mockOnGesture);

      expect(gestureHandler).toHaveProperty('onTouchStart');
      expect(gestureHandler).toHaveProperty('onTouchEnd');
      expect(gestureHandler).toHaveProperty('onTouchCancel');
      expect(typeof gestureHandler.onTouchStart).toBe('function');
      expect(typeof gestureHandler.onTouchEnd).toBe('function');
      expect(typeof gestureHandler.onTouchCancel).toBe('function');
    });

    it('应该创建优化的点击处理器', () => {
      const { result } = renderHook(() => useMobileOptimization());
      const mockOnClick = vi.fn();

      const optimizedClickHandler = result.current.createOptimizedClickHandler(
        mockOnClick,
        { preventDoubleClick: true }
      );

      expect(typeof optimizedClickHandler).toBe('function');
    });
  });

  describe('工具属性', () => {
    it('应该提供便捷的设备类型检查', () => {
      mockNavigator.userAgent = 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)';
      mockNavigator.maxTouchPoints = 2;

      const { result } = renderHook(() => useMobileOptimization());

      expect(result.current.isTouch).toBe(true);
      expect(result.current.isMobileDevice).toBe(true);
    });

    it('应该提供CSS类名帮助', () => {
      mockNavigator.userAgent = 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)';
      mockNavigator.maxTouchPoints = 2;
      mockWindow.innerWidth = 375;
      mockWindow.innerHeight = 812;

      const { result } = renderHook(() => useMobileOptimization());

      expect(result.current.mobileClasses.base).toBe('mobile');
      expect(result.current.mobileClasses.touch).toBe('touch-enabled');
      expect(result.current.mobileClasses.orientation).toBe('portrait');
      expect(result.current.mobileClasses.size).toBe('small');
    });
  });

  describe('配置选项', () => {
    it('应该接受自定义手势配置', () => {
      const customConfig = {
        longPressDelay: 800,
        swipeThreshold: 100
      };

      const { result } = renderHook(() => useMobileOptimization(customConfig));

      // 这里我们无法直接测试内部配置，但可以确保Hook正常工作
      expect(result.current.deviceInfo).toBeDefined();
      expect(result.current.hapticFeedback).toBeDefined();
    });
  });

  describe('滚动检测', () => {
    it('应该监听滚动事件', () => {
      // 模拟 window.addEventListener
      const originalAddEventListener = window.addEventListener;
      window.addEventListener = vi.fn();
      
      renderHook(() => useMobileOptimization());

      // 验证事件监听器被添加
      expect(window.addEventListener).toHaveBeenCalledWith(
        'scroll',
        expect.any(Function),
        { passive: true }
      );
      
      // 恢复原始方法
      window.addEventListener = originalAddEventListener;
    });

    it('应该在组件卸载时清理事件监听器', () => {
      // 模拟 window 方法
      const originalRemoveEventListener = window.removeEventListener;
      window.removeEventListener = vi.fn();
      
      const { unmount } = renderHook(() => useMobileOptimization());

      unmount();

      // 验证清理函数被调用
      expect(window.removeEventListener).toHaveBeenCalledWith(
        'scroll',
        expect.any(Function)
      );
      
      // 恢复原始方法
      window.removeEventListener = originalRemoveEventListener;
    });
  });
});