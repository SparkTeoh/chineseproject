import { useEffect, useState, useRef, useCallback } from 'react';

// 性能指标接口
interface PerformanceMetrics {
  fps: number;
  memoryUsage: number;
  renderTime: number;
  componentCount: number;
  networkLatency: number;
}

// 性能优化配置
interface PerformanceConfig {
  enableFPSMonitoring: boolean;
  enableMemoryMonitoring: boolean;
  enableRenderMonitoring: boolean;
  fpsThreshold: number;
  memoryThreshold: number;
  renderTimeThreshold: number;
}

// 性能监控Hook
export const usePerformanceMonitor = (config: Partial<PerformanceConfig> = {}) => {
  const defaultConfig: PerformanceConfig = {
    enableFPSMonitoring: true,
    enableMemoryMonitoring: true,
    enableRenderMonitoring: true,
    fpsThreshold: 30, // 30 FPS以下认为性能不佳
    memoryThreshold: 50 * 1024 * 1024, // 50MB
    renderTimeThreshold: 16, // 16ms (60 FPS)
    ...config
  };

  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    fps: 0,
    memoryUsage: 0,
    renderTime: 0,
    componentCount: 0,
    networkLatency: 0
  });

  const [performanceIssues, setPerformanceIssues] = useState<string[]>([]);
  const fpsCounter = useRef({ frames: 0, lastTime: 0 });
  const renderTimer = useRef<number>(0);

  // FPS监控
  useEffect(() => {
    if (!defaultConfig.enableFPSMonitoring) return;

    let animationFrame: number;
    const measureFPS = () => {
      const now = performance.now();
      fpsCounter.current.frames++;

      if (now - fpsCounter.current.lastTime >= 1000) {
        const fps = Math.round((fpsCounter.current.frames * 1000) / (now - fpsCounter.current.lastTime));
        
        setMetrics(prev => ({ ...prev, fps }));
        
        // 检查FPS性能
        if (fps < defaultConfig.fpsThreshold) {
          setPerformanceIssues(prev => {
            if (!prev.includes('低FPS')) {
              return [...prev, '低FPS'];
            }
            return prev;
          });
        } else {
          setPerformanceIssues(prev => prev.filter(issue => issue !== '低FPS'));
        }

        fpsCounter.current.frames = 0;
        fpsCounter.current.lastTime = now;
      }

      animationFrame = requestAnimationFrame(measureFPS);
    };

    measureFPS();
    return () => cancelAnimationFrame(animationFrame);
  }, [defaultConfig.enableFPSMonitoring, defaultConfig.fpsThreshold]);

  // 内存监控
  useEffect(() => {
    if (!defaultConfig.enableMemoryMonitoring) return;

    const checkMemory = () => {
      // @ts-ignore
      if (performance.memory) {
        // @ts-ignore
        const memoryUsage = performance.memory.usedJSHeapSize;
        setMetrics(prev => ({ ...prev, memoryUsage }));

        if (memoryUsage > defaultConfig.memoryThreshold) {
          setPerformanceIssues(prev => {
            if (!prev.includes('内存使用过高')) {
              return [...prev, '内存使用过高'];
            }
            return prev;
          });
        } else {
          setPerformanceIssues(prev => prev.filter(issue => issue !== '内存使用过高'));
        }
      }
    };

    const interval = setInterval(checkMemory, 5000); // 每5秒检查一次
    return () => clearInterval(interval);
  }, [defaultConfig.enableMemoryMonitoring, defaultConfig.memoryThreshold]);

  // 渲染时间监控
  const startRenderTimer = useCallback(() => {
    if (defaultConfig.enableRenderMonitoring) {
      renderTimer.current = performance.now();
    }
  }, [defaultConfig.enableRenderMonitoring]);

  const endRenderTimer = useCallback(() => {
    if (defaultConfig.enableRenderMonitoring && renderTimer.current) {
      const renderTime = performance.now() - renderTimer.current;
      setMetrics(prev => ({ ...prev, renderTime }));

      if (renderTime > defaultConfig.renderTimeThreshold) {
        console.warn(`渲染时间过长: ${renderTime.toFixed(2)}ms`);
      }
    }
  }, [defaultConfig.enableRenderMonitoring, defaultConfig.renderTimeThreshold]);

  return {
    metrics,
    performanceIssues,
    startRenderTimer,
    endRenderTimer,
    config: defaultConfig
  };
};

// 组件渲染优化Hook
export const useRenderOptimization = () => {
  const [shouldReduceQuality, setShouldReduceQuality] = useState(false);
  const { metrics, performanceIssues } = usePerformanceMonitor();

  useEffect(() => {
    const hasPerformanceIssues = performanceIssues.length > 0;
    const lowFPS = metrics.fps > 0 && metrics.fps < 30;
    const highMemory = metrics.memoryUsage > 30 * 1024 * 1024; // 30MB

    setShouldReduceQuality(hasPerformanceIssues || lowFPS || highMemory);
  }, [metrics, performanceIssues]);

  return {
    shouldReduceQuality,
    shouldReduceAnimations: shouldReduceQuality,
    shouldReduceEffects: shouldReduceQuality,
    shouldUseSimpleRendering: shouldReduceQuality
  };
};

// 懒加载Hook
export const useLazyLoading = <T>(
  items: T[],
  batchSize: number = 20,
  delay: number = 100
) => {
  const [loadedItems, setLoadedItems] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const loadNextBatch = useCallback(async () => {
    if (isLoading || currentIndex >= items.length) return;

    setIsLoading(true);
    
    // 模拟加载延迟
    await new Promise(resolve => setTimeout(resolve, delay));
    
    const nextIndex = Math.min(currentIndex + batchSize, items.length);
    const newItems = items.slice(currentIndex, nextIndex);
    
    setLoadedItems(prev => [...prev, ...newItems]);
    setCurrentIndex(nextIndex);
    setIsLoading(false);
  }, [items, currentIndex, batchSize, delay, isLoading]);

  const reset = useCallback(() => {
    setLoadedItems([]);
    setCurrentIndex(0);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (loadedItems.length === 0 && items.length > 0) {
      loadNextBatch();
    }
  }, [items, loadedItems.length, loadNextBatch]);

  return {
    loadedItems,
    isLoading,
    hasMore: currentIndex < items.length,
    loadMore: loadNextBatch,
    reset
  };
};

// 图片懒加载Hook
export const useImageLazyLoading = (src: string, threshold: number = 0.1) => {
  const [imageSrc, setImageSrc] = useState<string>('');
  const [isLoaded, setIsLoaded] = useState(false);
  const [isError, setIsError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !imageSrc) {
            setImageSrc(src);
            observer.disconnect();
          }
        });
      },
      { threshold }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, [src, imageSrc, threshold]);

  const handleLoad = useCallback(() => {
    setIsLoaded(true);
    setIsError(false);
  }, []);

  const handleError = useCallback(() => {
    setIsError(true);
    setIsLoaded(false);
  }, []);

  return {
    imgRef,
    imageSrc,
    isLoaded,
    isError,
    onLoad: handleLoad,
    onError: handleError
  };
};

// 防抖Hook
export const useDebounce = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// 节流Hook
export const useThrottle = <T extends (...args: any[]) => void>(
  callback: T,
  delay: number
): T => {
  const lastRun = useRef(Date.now());

  return useCallback(
    ((...args) => {
      if (Date.now() - lastRun.current >= delay) {
        callback(...args);
        lastRun.current = Date.now();
      }
    }) as T,
    [callback, delay]
  );
};

// 内存泄漏检测Hook
export const useMemoryLeakDetection = () => {
  const [leakWarnings, setLeakWarnings] = useState<string[]>([]);
  const timers = useRef<Set<NodeJS.Timeout>>(new Set());
  const intervals = useRef<Set<NodeJS.Timeout>>(new Set());
  const listeners = useRef<Map<string, EventListener>>(new Map());

  const addTimer = useCallback((timer: NodeJS.Timeout) => {
    timers.current.add(timer);
  }, []);

  const addInterval = useCallback((interval: NodeJS.Timeout) => {
    intervals.current.add(interval);
  }, []);

  const addListener = useCallback((element: EventTarget, event: string, listener: EventListener) => {
    const key = `${element.constructor.name}_${event}`;
    listeners.current.set(key, listener);
    element.addEventListener(event, listener);
  }, []);

  useEffect(() => {
    return () => {
      // 清理定时器
      timers.current.forEach(timer => clearTimeout(timer));
      intervals.current.forEach(interval => clearInterval(interval));
      
      // 清理事件监听器
      listeners.current.forEach((listener, key) => {
        console.warn(`潜在的内存泄漏: 事件监听器未清理 - ${key}`);
      });

      if (listeners.current.size > 0) {
        setLeakWarnings(prev => [...prev, '检测到未清理的事件监听器']);
      }
    };
  }, []);

  return {
    leakWarnings,
    addTimer,
    addInterval,
    addListener
  };
};