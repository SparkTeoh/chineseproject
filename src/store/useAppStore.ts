import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { 
  UserProgress, 
  AppSettings, 
  GameState, 
  GameType,
  LearningStats,
  Badge 
} from '../types';

interface AppState {
  // 用户数据
  userProgress: UserProgress;
  appSettings: AppSettings;
  gameState: GameState;
  learningStats: LearningStats;
  
  // 应用状态
  isLoading: boolean;
  currentPage: string;
  
  // 用户进度方法
  updateCharacterProgress: (characterId: string, correct: boolean, timeSpent: number) => void;
  updateWordProgress: (wordId: string, correct: boolean, timeSpent: number) => void;
  addScore: (points: number) => void;
  updateLearningStreak: () => void;
  
  // 游戏状态方法
  startGame: (gameType: GameType) => void;
  endGame: (finalScore: number) => void;
  updateGameScore: (score: number) => void;
  
  // 徽章和成就
  checkAndAwardBadges: () => Badge[];
  awardBadge: (badgeId: string) => void;
  
  // 设置管理
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  
  // 通用方法
  setLoading: (loading: boolean) => void;
  setCurrentPage: (page: string) => void;
  resetUserProgress: () => void;
}

// 默认用户进度
const defaultUserProgress: UserProgress = {
  userId: 'user_' + Date.now(),
  currentLevel: 1,
  totalScore: 0,
  badges: [],
  completedLessons: [],
  learningStreak: 0,
  lastActiveDate: new Date(),
  characterProgress: {},
  wordProgress: {},
};

// 默认应用设置
const defaultAppSettings: AppSettings = {
  soundEnabled: true,
  musicEnabled: true,
  volume: 0.8,
  language: 'zh-CN',
  difficulty: 'easy',
  colorTheme: 'default',
};

// 默认游戏状态
const defaultGameState: GameState = {
  currentGame: 'flashcard',
  score: 0,
  level: 1,
  lives: 3,
  timeElapsed: 0,
  isGameActive: false,
};

// 默认学习统计
const defaultLearningStats: LearningStats = {
  totalTimeSpent: 0,
  charactersLearned: 0,
  wordsLearned: 0,
  storiesCreated: 0,
  gamesPlayed: 0,
  averageAccuracy: 0,
  currentStreak: 0,
  longestStreak: 0,
};

// 预定义徽章
const predefinedBadges: Badge[] = [
  {
    id: 'beginner',
    name: '初学者',
    description: '完成第一个字卡学习',
    icon: '🌟',
    condition: { type: 'character_count', threshold: 1, description: '学会1个汉字' },
    earned: false,
  },
  {
    id: 'stroke_master',
    name: '笔画高手',
    description: '正确书写50个汉字',
    icon: '✍️',
    condition: { type: 'character_count', threshold: 50, description: '正确书写50个汉字' },
    earned: false,
  },
  {
    id: 'story_king',
    name: '故事大王',
    description: '创作10个故事',
    icon: '📚',
    condition: { type: 'story_count', threshold: 10, description: '创作10个故事' },
    earned: false,
  },
  {
    id: 'persistence_star',
    name: '坚持之星',
    description: '连续学习7天',
    icon: '🏆',
    condition: { type: 'streak', threshold: 7, description: '连续学习7天' },
    earned: false,
  },
  {
    id: 'score_achiever',
    name: '得分高手',
    description: '总分达到1000分',
    icon: '🎯',
    condition: { type: 'score', threshold: 1000, description: '总分达到1000分' },
    earned: false,
  },
];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // 初始状态
      userProgress: { ...defaultUserProgress, badges: predefinedBadges },
      appSettings: defaultAppSettings,
      gameState: defaultGameState,
      learningStats: defaultLearningStats,
      isLoading: false,
      currentPage: 'home',

      // 用户进度更新方法
      updateCharacterProgress: (characterId: string, correct: boolean, timeSpent: number) => {
        set((state) => {
          const currentProgress = state.userProgress.characterProgress[characterId] || {
            attempts: 0,
            correctCount: 0,
            lastPracticed: new Date(),
            mastered: false,
            timeSpent: 0,
          };

          const newProgress = {
            ...currentProgress,
            attempts: currentProgress.attempts + 1,
            correctCount: correct ? currentProgress.correctCount + 1 : currentProgress.correctCount,
            lastPracticed: new Date(),
            timeSpent: currentProgress.timeSpent + timeSpent,
            mastered: correct && currentProgress.correctCount + 1 >= 3, // 连续3次正确算掌握
          };

          return {
            userProgress: {
              ...state.userProgress,
              characterProgress: {
                ...state.userProgress.characterProgress,
                [characterId]: newProgress,
              },
            },
            learningStats: {
              ...state.learningStats,
              totalTimeSpent: state.learningStats.totalTimeSpent + timeSpent,
              charactersLearned: newProgress.mastered ? 
                state.learningStats.charactersLearned + 1 : 
                state.learningStats.charactersLearned,
            },
          };
        });
      },

      updateWordProgress: (wordId: string, correct: boolean, timeSpent: number) => {
        set((state) => {
          const currentProgress = state.userProgress.wordProgress[wordId] || {
            attempts: 0,
            correctCount: 0,
            lastPracticed: new Date(),
            mastered: false,
            timeSpent: 0,
          };

          const newProgress = {
            ...currentProgress,
            attempts: currentProgress.attempts + 1,
            correctCount: correct ? currentProgress.correctCount + 1 : currentProgress.correctCount,
            lastPracticed: new Date(),
            timeSpent: currentProgress.timeSpent + timeSpent,
            mastered: correct && currentProgress.correctCount + 1 >= 3,
          };

          return {
            userProgress: {
              ...state.userProgress,
              wordProgress: {
                ...state.userProgress.wordProgress,
                [wordId]: newProgress,
              },
            },
            learningStats: {
              ...state.learningStats,
              totalTimeSpent: state.learningStats.totalTimeSpent + timeSpent,
              wordsLearned: newProgress.mastered ? 
                state.learningStats.wordsLearned + 1 : 
                state.learningStats.wordsLearned,
            },
          };
        });
      },

      addScore: (points: number) => {
        set((state) => ({
          userProgress: {
            ...state.userProgress,
            totalScore: state.userProgress.totalScore + points,
          },
          gameState: {
            ...state.gameState,
            score: state.gameState.score + points,
          },
        }));
      },

      updateLearningStreak: () => {
        set((state) => {
          const today = new Date();
          const lastActive = new Date(state.userProgress.lastActiveDate);
          const daysDiff = Math.floor((today.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24));
          
          let newStreak = state.userProgress.learningStreak;
          if (daysDiff === 1) {
            newStreak += 1;
          } else if (daysDiff > 1) {
            newStreak = 1;
          }

          return {
            userProgress: {
              ...state.userProgress,
              learningStreak: newStreak,
              lastActiveDate: today,
            },
            learningStats: {
              ...state.learningStats,
              currentStreak: newStreak,
              longestStreak: Math.max(state.learningStats.longestStreak, newStreak),
            },
          };
        });
      },

      // 游戏状态管理
      startGame: (gameType: GameType) => {
        set((state) => ({
          gameState: {
            ...defaultGameState,
            currentGame: gameType,
            isGameActive: true,
          },
          learningStats: {
            ...state.learningStats,
            gamesPlayed: state.learningStats.gamesPlayed + 1,
          },
        }));
      },

      endGame: (finalScore: number) => {
        set((state) => ({
          gameState: {
            ...state.gameState,
            isGameActive: false,
            score: finalScore,
          },
        }));
      },

      updateGameScore: (score: number) => {
        set((state) => ({
          gameState: {
            ...state.gameState,
            score,
          },
        }));
      },

      // 徽章系统
      checkAndAwardBadges: () => {
        const state = get();
        const newBadges: Badge[] = [];

        state.userProgress.badges.forEach(badge => {
          if (!badge.earned) {
            let shouldAward = false;

            switch (badge.condition.type) {
              case 'score':
                shouldAward = state.userProgress.totalScore >= badge.condition.threshold;
                break;
              case 'streak':
                shouldAward = state.learningStats.currentStreak >= badge.condition.threshold;
                break;
              case 'character_count':
                shouldAward = state.learningStats.charactersLearned >= badge.condition.threshold;
                break;
              case 'story_count':
                shouldAward = state.learningStats.storiesCreated >= badge.condition.threshold;
                break;
            }

            if (shouldAward) {
              badge.earned = true;
              badge.earnedDate = new Date();
              newBadges.push(badge);
            }
          }
        });

        if (newBadges.length > 0) {
          set((state) => ({
            userProgress: {
              ...state.userProgress,
              badges: [...state.userProgress.badges],
            },
          }));
        }

        return newBadges;
      },

      awardBadge: (badgeId: string) => {
        set((state) => ({
          userProgress: {
            ...state.userProgress,
            badges: state.userProgress.badges.map(badge =>
              badge.id === badgeId 
                ? { ...badge, earned: true, earnedDate: new Date() }
                : badge
            ),
          },
        }));
      },

      // 设置管理
      updateSettings: (newSettings: Partial<AppSettings>) => {
        set((state) => ({
          appSettings: {
            ...state.appSettings,
            ...newSettings,
          },
        }));
      },

      // 通用方法
      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      setCurrentPage: (page: string) => {
        set({ currentPage: page });
      },

      resetUserProgress: () => {
        set({
          userProgress: { ...defaultUserProgress, badges: predefinedBadges },
          learningStats: defaultLearningStats,
          gameState: defaultGameState,
        });
      },
    }),
    {
      name: 'chinese-learning-app-storage',
      partialize: (state) => ({
        userProgress: state.userProgress,
        appSettings: state.appSettings,
        learningStats: state.learningStats,
      }),
    }
  )
);