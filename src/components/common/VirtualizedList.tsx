import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface VirtualizedListProps<T> {
  items: T[];
  itemHeight: number;
  containerHeight?: number;
  overscan?: number;
  className?: string;
  renderItem: (item: T, index: number, isVisible: boolean) => React.ReactNode;
  onItemClick?: (item: T, index: number) => void;
  enableVirtualization?: boolean;
  loadingPlaceholder?: React.ReactNode;
  emptyPlaceholder?: React.ReactNode;
}

interface VirtualItem {
  index: number;
  start: number;
  end: number;
}

const VirtualizedList = <T,>({
  items,
  itemHeight,
  containerHeight = 400,
  overscan = 5,
  className = '',
  renderItem,
  onItemClick,
  enableVirtualization = true,
  loadingPlaceholder,
  emptyPlaceholder
}: VirtualizedListProps<T>) => {
  const [scrollTop, setScrollTop] = useState(0);
  const [isScrolling, setIsScrolling] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollElementRef = useRef<HTMLDivElement>(null);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 计算可见项目数量
  const visibleCount = Math.ceil(containerHeight / itemHeight);
  
  // 决定是否启用虚拟化
  const shouldVirtualize = enableVirtualization && items.length > visibleCount * 2;

  // 计算虚拟项目
  const virtualItems = useMemo((): VirtualItem[] => {
    if (!shouldVirtualize) {
      return items.map((_, index) => ({
        index,
        start: index * itemHeight,
        end: (index + 1) * itemHeight
      }));
    }

    const start = Math.floor(scrollTop / itemHeight);
    const end = Math.min(start + visibleCount + overscan, items.length);
    const startIndex = Math.max(0, start - overscan);

    const virtualItems: VirtualItem[] = [];
    for (let i = startIndex; i < end; i++) {
      virtualItems.push({
        index: i,
        start: i * itemHeight,
        end: (i + 1) * itemHeight
      });
    }
    return virtualItems;
  }, [scrollTop, itemHeight, items.length, visibleCount, overscan, shouldVirtualize]);

  // 总高度
  const totalHeight = items.length * itemHeight;

  // 滚动处理
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const scrollTop = e.currentTarget.scrollTop;
    setScrollTop(scrollTop);
    setIsScrolling(true);

    // 清除之前的超时
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    // 设置新的超时来检测滚动结束
    scrollTimeoutRef.current = setTimeout(() => {
      setIsScrolling(false);
    }, 150);
  }, []);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  // 键盘导航支持
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!scrollElementRef.current) return;

    const currentScrollTop = scrollElementRef.current.scrollTop;
    const maxScrollTop = totalHeight - containerHeight;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        scrollElementRef.current.scrollTop = Math.min(
          currentScrollTop + itemHeight,
          maxScrollTop
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        scrollElementRef.current.scrollTop = Math.max(
          currentScrollTop - itemHeight,
          0
        );
        break;
      case 'PageDown':
        e.preventDefault();
        scrollElementRef.current.scrollTop = Math.min(
          currentScrollTop + containerHeight,
          maxScrollTop
        );
        break;
      case 'PageUp':
        e.preventDefault();
        scrollElementRef.current.scrollTop = Math.max(
          currentScrollTop - containerHeight,
          0
        );
        break;
      case 'Home':
        e.preventDefault();
        scrollElementRef.current.scrollTop = 0;
        break;
      case 'End':
        e.preventDefault();
        scrollElementRef.current.scrollTop = maxScrollTop;
        break;
    }
  }, [totalHeight, containerHeight, itemHeight]);

  // 空状态
  if (items.length === 0) {
    return (
      <div 
        className={`flex items-center justify-center ${className}`}
        style={{ height: containerHeight }}
      >
        {emptyPlaceholder || (
          <div className="text-gray-500 text-center">
            <div className="text-4xl mb-2">📝</div>
            <div>暂无数据</div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${className}`}
      style={{ height: containerHeight }}
    >
      <div
        ref={scrollElementRef}
        className="h-full overflow-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="listbox"
        aria-label="虚拟化列表"
      >
        <div
          style={{ 
            height: totalHeight, 
            position: 'relative' 
          }}
        >
          <AnimatePresence mode="popLayout">
            {virtualItems.map((virtualItem) => {
              const item = items[virtualItem.index];
              const isVisible = virtualItem.start >= scrollTop - itemHeight * overscan &&
                              virtualItem.end <= scrollTop + containerHeight + itemHeight * overscan;

              return (
                <motion.div
                  key={`item-${virtualItem.index}`}
                  layout={!isScrolling}
                  initial={shouldVirtualize ? { opacity: 0, y: 20 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldVirtualize ? { opacity: 0, y: -20 } : false}
                  transition={{ 
                    duration: isScrolling ? 0 : 0.2,
                    layout: { duration: isScrolling ? 0 : 0.3 }
                  }}
                  style={{
                    position: 'absolute',
                    top: virtualItem.start,
                    left: 0,
                    right: 0,
                    height: itemHeight,
                  }}
                  className="flex items-center"
                  onClick={() => onItemClick?.(item, virtualItem.index)}
                  role="option"
                  aria-selected={false}
                  tabIndex={-1}
                >
                  {renderItem(item, virtualItem.index, isVisible)}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* 滚动指示器 */}
      {shouldVirtualize && items.length > visibleCount && (
        <div className="absolute right-1 top-2 bottom-2 w-1 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            className="w-full bg-blue-500 rounded-full"
            style={{
              height: `${Math.max((containerHeight / totalHeight) * 100, 10)}%`,
            }}
            animate={{
              y: `${(scrollTop / (totalHeight - containerHeight)) * (100 - (containerHeight / totalHeight) * 100)}%`
            }}
            transition={{ type: "tween", duration: 0.1 }}
          />
        </div>
      )}

      {/* 性能指示器 */}
      {shouldVirtualize && (
        <div className="absolute bottom-2 left-2 text-xs text-gray-500 bg-white bg-opacity-75 px-2 py-1 rounded">
          渲染: {virtualItems.length}/{items.length}
        </div>
      )}
    </div>
  );
};

// Hook for external use
export const useVirtualizedList = <T,>(items: T[], itemHeight: number) => {
  const [containerHeight, setContainerHeight] = useState(400);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateHeight = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setContainerHeight(rect.height);
      }
    };

    updateHeight();
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, []);

  const visibleCount = Math.ceil(containerHeight / itemHeight);
  const shouldVirtualize = items.length > visibleCount * 2;

  return {
    containerRef,
    containerHeight,
    visibleCount,
    shouldVirtualize,
    totalHeight: items.length * itemHeight
  };
};

export default VirtualizedList;