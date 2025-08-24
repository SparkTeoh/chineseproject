// 音频管理器
export class AudioManager {
  private audioContext: AudioContext | null = null;
  private currentAudio: HTMLAudioElement | null = null;
  private isInitialized = false;
  private volume = 0.8;

  constructor() {
    this.initializeAudioContext();
  }

  private async initializeAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.isInitialized = true;
    } catch (error) {
      console.warn('Web Audio API not supported:', error);
    }
  }

  // 播放音频文件
  async play(audioUrl: string): Promise<void> {
    try {
      // 停止当前播放的音频
      if (this.currentAudio) {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      }

      // 创建新的音频元素
      this.currentAudio = new Audio(audioUrl);
      this.currentAudio.volume = this.volume;
      
      // 添加事件监听器
      this.currentAudio.addEventListener('ended', () => {
        this.currentAudio = null;
      });

      this.currentAudio.addEventListener('error', (e) => {
        console.error('Audio playback error:', e);
        this.currentAudio = null;
      });

      // 播放音频
      await this.currentAudio.play();
    } catch (error) {
      console.error('Failed to play audio:', error);
      throw error;
    }
  }

  // 播放成功音效
  async playSuccessSound(): Promise<void> {
    try {
      await this.play('/sounds/success.mp3');
    } catch (error) {
      // 如果音频文件不存在，使用Web Audio API生成简单音效
      this.generateSuccessBeep();
    }
  }

  // 播放错误音效
  async playErrorSound(): Promise<void> {
    try {
      await this.play('/sounds/error.mp3');
    } catch (error) {
      this.generateErrorBeep();
    }
  }

  // 播放鼓励音效
  async playEncouragementSound(): Promise<void> {
    try {
      await this.play('/sounds/encouragement.mp3');
    } catch (error) {
      this.generateEncouragementBeep();
    }
  }

  // 播放完成音效
  async playCompletionSound(): Promise<void> {
    try {
      await this.play('/sounds/completion.mp3');
    } catch (error) {
      this.generateCompletionBeep();
    }
  }

  // 播放按钮悬停音效
  async playHoverSound(): Promise<void> {
    try {
      await this.play('/sounds/hover.mp3');
    } catch (error) {
      this.generateHoverBeep();
    }
  }

  // 生成成功音效（使用Web Audio API）
  private generateSuccessBeep() {
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.setValueAtTime(523.25, this.audioContext.currentTime); // C5
    oscillator.frequency.setValueAtTime(659.25, this.audioContext.currentTime + 0.1); // E5
    oscillator.frequency.setValueAtTime(783.99, this.audioContext.currentTime + 0.2); // G5

    gainNode.gain.setValueAtTime(0.3 * this.volume, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.3);
  }

  // 生成错误音效
  private generateErrorBeep() {
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
    oscillator.type = 'sawtooth';

    gainNode.gain.setValueAtTime(0.2 * this.volume, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.2);
  }

  // 生成鼓励音效
  private generateEncouragementBeep() {
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    // 上升音调序列
    oscillator.frequency.setValueAtTime(440, this.audioContext.currentTime); // A4
    oscillator.frequency.setValueAtTime(523.25, this.audioContext.currentTime + 0.1); // C5
    oscillator.frequency.setValueAtTime(659.25, this.audioContext.currentTime + 0.2); // E5
    oscillator.frequency.setValueAtTime(783.99, this.audioContext.currentTime + 0.3); // G5

    gainNode.gain.setValueAtTime(0.2 * this.volume, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.4);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.4);
  }

  // 生成完成音效
  private generateCompletionBeep() {
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    // 胜利音效：C大调和弦
    oscillator.frequency.setValueAtTime(523.25, this.audioContext.currentTime); // C5
    
    gainNode.gain.setValueAtTime(0.3 * this.volume, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.6);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.6);
  }

  // 生成悬停音效
  private generateHoverBeep() {
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.setValueAtTime(1000, this.audioContext.currentTime);
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.05 * this.volume, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.05);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.05);
  }

  // 暂停当前音频
  pause(): void {
    if (this.currentAudio && !this.currentAudio.paused) {
      this.currentAudio.pause();
    }
  }

  // 停止当前音频
  stop(): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
  }

  // 设置音量
  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.currentAudio) {
      this.currentAudio.volume = this.volume;
    }
  }

  // 获取当前播放状态
  get isPlaying(): boolean {
    return this.currentAudio ? !this.currentAudio.paused : false;
  }

  // 获取音频上下文状态
  get contextState(): string {
    return this.audioContext?.state || 'unavailable';
  }

  // 恢复音频上下文（用于用户交互后激活）
  async resumeContext(): Promise<void> {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
  }

  // 录音功能（用于朗读模块）
  async startRecording(): Promise<MediaRecorder | null> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      return mediaRecorder;
    } catch (error) {
      console.error('Failed to start recording:', error);
      return null;
    }
  }

  // 播放录音
  async playRecording(audioBlob: Blob): Promise<void> {
    const audioUrl = URL.createObjectURL(audioBlob);
    await this.play(audioUrl);
    // 播放完成后清理URL
    setTimeout(() => URL.revokeObjectURL(audioUrl), 1000);
  }

  // 文字转语音 (TTS)
  async speak(text: string, options?: { lang?: string; rate?: number; pitch?: number }): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!('speechSynthesis' in window)) {
        console.warn('Speech Synthesis not supported');
        reject(new Error('Speech Synthesis not supported'));
        return;
      }

      // 停止任何正在进行的语音合成
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      
      // 设置语音参数
      utterance.lang = options?.lang || 'zh-CN';
      utterance.rate = (options?.rate || 0.8) * this.volume;
      utterance.pitch = options?.pitch || 1;
      utterance.volume = this.volume;

      // 事件监听
      utterance.onend = () => resolve();
      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event);
        reject(new Error(`Speech synthesis error: ${event.error}`));
      };

      // 开始语音合成
      window.speechSynthesis.speak(utterance);
    });
  }

  // 停止语音合成
  stopSpeaking(): void {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  // 检查是否正在说话
  get isSpeaking(): boolean {
    return 'speechSynthesis' in window && window.speechSynthesis.speaking;
  }
}

// 创建全局音频管理器实例
export const audioManager = new AudioManager();

// React Hook for audio management
import { useCallback, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';

export const useAudio = () => {
  const { appSettings, updateSettings } = useAppStore();

  // 初始化音频管理器音量
  useEffect(() => {
    audioManager.setVolume(appSettings.volume);
  }, [appSettings.volume]);

  const playCharacterAudio = useCallback(async (audioUrl: string) => {
    if (!appSettings.soundEnabled) return;
    
    try {
      await audioManager.resumeContext();
      await audioManager.play(audioUrl);
    } catch (error) {
      console.error('Failed to play character audio:', error);
    }
  }, [appSettings.soundEnabled]);

  const playSuccessSound = useCallback(async () => {
    if (!appSettings.soundEnabled) return;
    
    try {
      await audioManager.resumeContext();
      await audioManager.playSuccessSound();
    } catch (error) {
      console.error('Failed to play success sound:', error);
    }
  }, [appSettings.soundEnabled]);

  const playErrorSound = useCallback(async () => {
    if (!appSettings.soundEnabled) return;
    
    try {
      await audioManager.resumeContext();
      await audioManager.playErrorSound();
    } catch (error) {
      console.error('Failed to play error sound:', error);
    }
  }, [appSettings.soundEnabled]);

  const playEncouragementSound = useCallback(async () => {
    if (!appSettings.soundEnabled) return;
    
    try {
      await audioManager.resumeContext();
      await audioManager.playEncouragementSound();
    } catch (error) {
      console.error('Failed to play encouragement sound:', error);
    }
  }, [appSettings.soundEnabled]);

  const playCompletionSound = useCallback(async () => {
    if (!appSettings.soundEnabled) return;
    
    try {
      await audioManager.resumeContext();
      await audioManager.playCompletionSound();
    } catch (error) {
      console.error('Failed to play completion sound:', error);
    }
  }, [appSettings.soundEnabled]);

  const playHoverSound = useCallback(async () => {
    if (!appSettings.soundEnabled) return;
    
    try {
      await audioManager.resumeContext();
      await audioManager.playHoverSound();
    } catch (error) {
      console.error('Failed to play hover sound:', error);
    }
  }, [appSettings.soundEnabled]);

  const setVolume = useCallback((volume: number) => {
    audioManager.setVolume(volume);
    updateSettings({ volume });
  }, [updateSettings]);

  const speak = useCallback(async (text: string, options?: { lang?: string; rate?: number; pitch?: number }) => {
    if (!appSettings.soundEnabled) return;
    
    try {
      await audioManager.resumeContext();
      await audioManager.speak(text, options);
    } catch (error) {
      console.error('Failed to speak text:', error);
    }
  }, [appSettings.soundEnabled]);

  const playClickSound = useCallback(async () => {
    if (!appSettings.soundEnabled) return;
    
    try {
      await audioManager.resumeContext();
      await audioManager.playClickSound();
    } catch (error) {
      console.error('Failed to play click sound:', error);
    }
  }, [appSettings.soundEnabled]);

  const stopSpeaking = useCallback(() => {
    audioManager.stopSpeaking();
  }, []);

  const toggleSound = useCallback(() => {
    updateSettings({ soundEnabled: !appSettings.soundEnabled });
  }, [appSettings.soundEnabled, updateSettings]);

  return {
    playCharacterAudio,
    playSuccessSound,
    playErrorSound,
    playClickSound,
    playEncouragementSound,
    playCompletionSound,
    playHoverSound,
    speak,
    stopSpeaking,
    setVolume,
    toggleSound,
    isPlaying: audioManager.isPlaying,
    isSpeaking: audioManager.isSpeaking,
    volume: appSettings.volume,
    soundEnabled: appSettings.soundEnabled,
  };
};