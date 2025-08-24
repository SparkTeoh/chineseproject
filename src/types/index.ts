// 核心数据类型定义

// 汉字数据结构
export interface Character {
  id: string;
  char: string;          // 汉字
  pinyin: string;        // 拼音
  meaning: string;       // 含义
  imageUrl: string;      // 配图
  audioUrl: string;      // 发音文件
  strokes: StrokeData[]; // 笔画数据
  difficulty: number;    // 难度等级 (1-5)
  category: string;      // 分类标签
}

// 笔画数据
export interface StrokeData {
  id: number;
  path: string;          // SVG路径
  order: number;         // 笔画顺序
  direction: string;     // 笔画方向提示
}

// 词语数据结构
export interface Word {
  id: string;
  word: string;          // 词语
  characters: string[];  // 组成汉字的ID
  pinyin: string;        // 拼音
  meaning: string;       // 含义
  imageUrl: string;      // 配图
  audioUrl: string;      // 发音文件
  sentences: string[];   // 例句
  difficulty: number;    // 难度等级
  category: string;      // 分类（动物、食物、用品等）
}

// 故事数据结构
export interface Story {
  id: string;
  title: string;
  content: StoryElement[];
  difficulty: number;
  theme: string;
  imageUrl?: string;
}

export interface StoryElement {
  type: 'text' | 'image' | 'audio';
  content: string;
  imageUrl?: string;
  audioUrl?: string;
}

// 用户进度数据
export interface UserProgress {
  userId: string;
  currentLevel: number;
  totalScore: number;
  badges: Badge[];
  completedLessons: string[];
  learningStreak: number;
  lastActiveDate: Date;
  characterProgress: {
    [characterId: string]: CharacterProgress;
  };
  wordProgress: {
    [wordId: string]: WordProgress;
  };
}

export interface CharacterProgress {
  attempts: number;
  correctCount: number;
  lastPracticed: Date;
  mastered: boolean;
  timeSpent: number; // 总学习时间（秒）
}

export interface WordProgress {
  attempts: number;
  correctCount: number;
  lastPracticed: Date;
  mastered: boolean;
  timeSpent: number;
}

// 徽章系统
export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition: BadgeCondition;
  earned: boolean;
  earnedDate?: Date;
}

export interface BadgeCondition {
  type: 'score' | 'streak' | 'character_count' | 'story_count' | 'time_spent';
  threshold: number;
  description: string;
}

// 游戏状态
export interface GameState {
  currentGame: GameType;
  score: number;
  level: number;
  lives: number;
  timeElapsed: number;
  isGameActive: boolean;
}

export type GameType = 
  | 'flashcard'
  | 'listen_and_select'
  | 'picture_to_word'
  | 'drag_and_drop'
  | 'stroke_practice'
  | 'fill_blank'
  | 'story_builder';

// 音频相关
export interface AudioManager {
  play: (audioUrl: string) => Promise<void>;
  pause: () => void;
  stop: () => void;
  setVolume: (volume: number) => void;
  isPlaying: boolean;
}

// 学习课程
export interface Lesson {
  id: string;
  title: string;
  description: string;
  characters: string[]; // 汉字ID列表
  words: string[];      // 词语ID列表
  games: GameType[];    // 包含的游戏类型
  difficulty: number;
  estimatedTime: number; // 预计完成时间（分钟）
  prerequisites: string[]; // 前置课程ID
}

// 应用设置
export interface AppSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  volume: number;
  language: 'zh-CN' | 'en-US';
  difficulty: 'easy' | 'medium' | 'hard';
  colorTheme: 'default' | 'high-contrast';
}

// API响应类型
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// 学习统计
export interface LearningStats {
  totalTimeSpent: number;
  charactersLearned: number;
  wordsLearned: number;
  storiesCreated: number;
  gamesPlayed: number;
  averageAccuracy: number;
  currentStreak: number;
  longestStreak: number;
}