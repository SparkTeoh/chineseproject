interface AudioPoolEntry {
  audio: HTMLAudioElement;
  isLoaded: boolean;
  isPlaying: boolean;
  lastUsed: number;
}

interface PreloadConfig {
  maxPoolSize: number;
  preloadDelay: number;
  cacheTimeout: number;
  priority: 'high' | 'medium' | 'low';
}

export class AudioPreloader {
  private audioPool = new Map<string, AudioPoolEntry[]>();
  private loadingPromises = new Map<string, Promise<void>>();
  private config: PreloadConfig;
  private preloadQueue: string[] = [];
  private isPreloading = false;

  constructor(config: Partial<PreloadConfig> = {}) {
    this.config = {
      maxPoolSize: 3,
      preloadDelay: 100,
      cacheTimeout: 5 * 60 * 1000, // 5分钟
      priority: 'medium',
      ...config
    };

    // 定期清理不活跃的音频
    setInterval(() => this.cleanupInactiveAudio(), 30000);
  }

  // 预加载音频文件
  async preloadAudio(url: string, priority: 'high' | 'medium' | 'low' = 'medium'): Promise<void> {
    if (this.audioPool.has(url)) {
      return; // 已经预加载过
    }

    // 检查是否已在加载中
    if (this.loadingPromises.has(url)) {
      return this.loadingPromises.get(url);
    }

    const loadPromise = this.loadAudioFile(url);
    this.loadingPromises.set(url, loadPromise);

    try {
      await loadPromise;
    } finally {
      this.loadingPromises.delete(url);
    }
  }

  // 批量预加载音频
  async preloadAudioBatch(urls: string[], priority: 'high' | 'medium' | 'low' = 'medium'): Promise<void> {
    // 根据优先级排序
    const sortedUrls = this.sortByPriority(urls, priority);
    
    // 分批加载，避免网络拥塞
    const batchSize = priority === 'high' ? 5 : 3;
    for (let i = 0; i < sortedUrls.length; i += batchSize) {
      const batch = sortedUrls.slice(i, i + batchSize);
      await Promise.all(batch.map(url => this.preloadAudio(url, priority)));
      
      // 如果不是高优先级，添加延迟
      if (priority !== 'high' && i + batchSize < sortedUrls.length) {
        await new Promise(resolve => setTimeout(resolve, this.config.preloadDelay));
      }
    }
  }

  // 获取预加载的音频实例
  getAudio(url: string): HTMLAudioElement | null {
    const pool = this.audioPool.get(url);
    if (!pool || pool.length === 0) {
      return null;
    }

    // 查找空闲的音频实例
    for (const entry of pool) {
      if (!entry.isPlaying && entry.isLoaded) {
        entry.lastUsed = Date.now();
        return entry.audio;
      }
    }

    // 如果没有空闲实例，返回第一个
    const entry = pool[0];
    entry.lastUsed = Date.now();
    return entry.audio;
  }

  // 播放音频
  async playAudio(url: string): Promise<void> {
    let audio = this.getAudio(url);
    
    if (!audio) {
      // 如果没有预加载，立即加载并播放
      console.warn(`音频未预加载: ${url}，立即加载...`);
      await this.preloadAudio(url, 'high');
      audio = this.getAudio(url);
    }

    if (audio) {
      try {
        const pool = this.audioPool.get(url);
        const entry = pool?.find(e => e.audio === audio);
        
        if (entry) {
          entry.isPlaying = true;
          audio.currentTime = 0;
          
          await audio.play();
          
          // 播放结束后重置状态
          audio.addEventListener('ended', () => {
            entry.isPlaying = false;
          }, { once: true });
        }
      } catch (error) {
        console.error(`播放音频失败: ${url}`, error);
        throw error;
      }
    }
  }

  // 停止所有音频
  stopAllAudio(): void {
    this.audioPool.forEach((pool) => {
      pool.forEach((entry) => {
        if (entry.isPlaying) {
          entry.audio.pause();
          entry.audio.currentTime = 0;
          entry.isPlaying = false;
        }
      });
    });
  }

  // 预加载游戏相关音频
  async preloadGameAudio(gameType: string): Promise<void> {
    const gameAudioMap: Record<string, string[]> = {
      'flashcard': [
        '/audio/success.mp3',
        '/audio/error.mp3',
        '/audio/click.mp3',
        '/audio/encouragement.mp3'
      ],
      'picture-word': [
        '/audio/success.mp3',
        '/audio/error.mp3',
        '/audio/click.mp3',
        '/audio/completion.mp3'
      ],
      'fill-blank': [
        '/audio/success.mp3',
        '/audio/error.mp3',
        '/audio/click.mp3',
        '/audio/hint.mp3'
      ]
    };

    const audioUrls = gameAudioMap[gameType] || [];
    await this.preloadAudioBatch(audioUrls, 'high');
  }

  // 预加载字符发音
  async preloadCharacterAudio(characters: string[]): Promise<void> {
    const audioUrls = characters.map(char => this.getCharacterAudioUrl(char));
    await this.preloadAudioBatch(audioUrls, 'medium');
  }

  // 获取缓存状态
  getCacheStatus(): { total: number; loaded: number; playing: number } {
    let total = 0;
    let loaded = 0;
    let playing = 0;

    this.audioPool.forEach((pool) => {
      total += pool.length;
      pool.forEach((entry) => {
        if (entry.isLoaded) loaded++;
        if (entry.isPlaying) playing++;
      });
    });

    return { total, loaded, playing };
  }

  // 清理音频缓存
  clearCache(): void {
    this.stopAllAudio();
    this.audioPool.clear();
    this.loadingPromises.clear();
    console.log('音频缓存已清理');
  }

  // 私有方法：加载音频文件
  private async loadAudioFile(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const audio = new HTMLAudioElement();
      audio.preload = 'auto';
      audio.volume = 0.8;

      const entry: AudioPoolEntry = {
        audio,
        isLoaded: false,
        isPlaying: false,
        lastUsed: Date.now()
      };

      audio.addEventListener('canplaythrough', () => {
        entry.isLoaded = true;
        
        // 添加到音频池
        if (!this.audioPool.has(url)) {
          this.audioPool.set(url, []);
        }
        
        const pool = this.audioPool.get(url)!;
        if (pool.length < this.config.maxPoolSize) {
          pool.push(entry);
        }
        
        console.log(`音频预加载完成: ${url}`);
        resolve();
      });

      audio.addEventListener('error', (error) => {
        console.error(`音频加载失败: ${url}`, error);
        reject(new Error(`Failed to load audio: ${url}`));
      });

      audio.src = url;
    });
  }

  // 私有方法：按优先级排序
  private sortByPriority(urls: string[], priority: 'high' | 'medium' | 'low'): string[] {
    if (priority === 'high') {
      return urls; // 高优先级保持原顺序
    }
    
    // 其他优先级随机打乱，避免网络瓶颈
    return urls.sort(() => Math.random() - 0.5);
  }

  // 私有方法：清理不活跃的音频
  private cleanupInactiveAudio(): void {
    const now = Date.now();
    const timeout = this.config.cacheTimeout;

    this.audioPool.forEach((pool, url) => {
      const activeEntries = pool.filter((entry) => {
        const isActive = entry.isPlaying || (now - entry.lastUsed) < timeout;
        if (!isActive) {
          entry.audio.src = ''; // 释放内存
        }
        return isActive;
      });

      if (activeEntries.length === 0) {
        this.audioPool.delete(url);
      } else {
        this.audioPool.set(url, activeEntries);
      }
    });
  }

  // 私有方法：获取字符音频URL
  private getCharacterAudioUrl(character: string): string {
    // 使用Web Speech API或预录音频
    return `/audio/characters/${encodeURIComponent(character)}.mp3`;
  }
}

// 全局音频预加载器实例
export const audioPreloader = new AudioPreloader({
  maxPoolSize: 3,
  preloadDelay: 50,
  cacheTimeout: 10 * 60 * 1000, // 10分钟
  priority: 'medium'
});

// React Hook for audio preloading
import { useEffect, useState } from 'react';

export const useAudioPreloader = () => {
  const [isPreloading, setIsPreloading] = useState(false);
  const [cacheStatus, setCacheStatus] = useState({ total: 0, loaded: 0, playing: 0 });

  useEffect(() => {
    const updateStatus = () => {
      setCacheStatus(audioPreloader.getCacheStatus());
    };

    const interval = setInterval(updateStatus, 1000);
    updateStatus();

    return () => clearInterval(interval);
  }, []);

  const preloadGameAudio = async (gameType: string) => {
    setIsPreloading(true);
    try {
      await audioPreloader.preloadGameAudio(gameType);
    } finally {
      setIsPreloading(false);
    }
  };

  const preloadCharacterAudio = async (characters: string[]) => {
    setIsPreloading(true);
    try {
      await audioPreloader.preloadCharacterAudio(characters);
    } finally {
      setIsPreloading(false);
    }
  };

  return {
    isPreloading,
    cacheStatus,
    preloadGameAudio,
    preloadCharacterAudio,
    playAudio: audioPreloader.playAudio.bind(audioPreloader),
    stopAll: audioPreloader.stopAllAudio.bind(audioPreloader),
    clearCache: audioPreloader.clearCache.bind(audioPreloader)
  };
};