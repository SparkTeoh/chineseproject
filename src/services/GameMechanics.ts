import { UserProgress, Badge, Character, Word } from '../types';

// 游戏化机制管理器
export class GameMechanics {
  
  // 积分规则
  static readonly SCORE_RULES = {
    CORRECT_ANSWER: 10,           // 正确答案基础分
    FIRST_TRY: 5,                // 第一次尝试额外分
    STREAK_BONUS: 2,             // 连续正确额外分
    CHARACTER_MASTERY: 25,       // 掌握汉字奖励分
    WORD_MASTERY: 30,            // 掌握词语奖励分
    LESSON_COMPLETE: 50,         // 完成课程奖励分
    DAILY_LOGIN: 5,              // 每日登录奖励分
    STREAK_MULTIPLIER: 1.2,      // 连续学习倍数
  };

  // 等级系统
  static readonly LEVEL_THRESHOLDS = [
    0,     // 等级1
    100,   // 等级2  
    250,   // 等级3
    500,   // 等级4
    1000,  // 等级5
    2000,  // 等级6
    4000,  // 等级7
    7000,  // 等级8
    12000, // 等级9
    20000, // 等级10
  ];

  // 计算当前等级
  static calculateLevel(totalScore: number): number {
    for (let i = this.LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
      if (totalScore >= this.LEVEL_THRESHOLDS[i]) {
        return i + 1;
      }
    }
    return 1;
  }

  // 计算到下一等级需要的分数
  static getScoreToNextLevel(totalScore: number): { needed: number; total: number } {
    const currentLevel = this.calculateLevel(totalScore);
    const nextThreshold = this.LEVEL_THRESHOLDS[currentLevel] || this.LEVEL_THRESHOLDS[this.LEVEL_THRESHOLDS.length - 1];
    const currentThreshold = this.LEVEL_THRESHOLDS[currentLevel - 1] || 0;
    
    return {
      needed: Math.max(0, nextThreshold - totalScore),
      total: nextThreshold - currentThreshold
    };
  }

  // 计算答题得分
  static calculateAnswerScore(
    isCorrect: boolean, 
    attempts: number, 
    currentStreak: number,
    timeSpent: number
  ): number {
    if (!isCorrect) return 0;

    let score = this.SCORE_RULES.CORRECT_ANSWER;

    // 第一次尝试奖励
    if (attempts === 1) {
      score += this.SCORE_RULES.FIRST_TRY;
    }

    // 连续正确奖励
    if (currentStreak > 1) {
      score += Math.min(currentStreak * this.SCORE_RULES.STREAK_BONUS, 20);
    }

    // 时间奖励（快速答题）
    if (timeSpent < 5) {
      score += 3;
    } else if (timeSpent < 10) {
      score += 1;
    }

    return Math.floor(score);
  }

  // 检查徽章获得条件
  static checkBadgeConditions(userProgress: UserProgress): Badge[] {
    const newBadges: Badge[] = [];
    
    userProgress.badges.forEach(badge => {
      if (!badge.earned) {
        let shouldAward = false;

        switch (badge.condition.type) {
          case 'score':
            shouldAward = userProgress.totalScore >= badge.condition.threshold;
            break;
            
          case 'streak':
            shouldAward = userProgress.learningStreak >= badge.condition.threshold;
            break;
            
          case 'character_count':
            const masteredCharacters = Object.values(userProgress.characterProgress)
              .filter(progress => progress.mastered).length;
            shouldAward = masteredCharacters >= badge.condition.threshold;
            break;
            
          case 'story_count':
            // 这里需要从用户数据中获取创作的故事数量
            const storiesCreated = 0; // 暂时设为0，后续实现故事系统时更新
            shouldAward = storiesCreated >= badge.condition.threshold;
            break;
            
          case 'time_spent':
            // 计算总学习时间
            const totalTime = Object.values(userProgress.characterProgress)
              .reduce((total, progress) => total + progress.timeSpent, 0);
            shouldAward = totalTime >= badge.condition.threshold * 60; // 转换为秒
            break;
        }

        if (shouldAward) {
          badge.earned = true;
          badge.earnedDate = new Date();
          newBadges.push(badge);
        }
      }
    });

    return newBadges;
  }

  // 生成动态徽章
  static generateDynamicBadges(userProgress: UserProgress): Badge[] {
    const dynamicBadges: Badge[] = [];
    
    // 基于当前等级生成徽章
    const currentLevel = this.calculateLevel(userProgress.totalScore);
    if (currentLevel >= 5) {
      dynamicBadges.push({
        id: `level_${currentLevel}`,
        name: `等级达人${currentLevel}`,
        description: `达到等级${currentLevel}`,
        icon: '🌟',
        condition: { type: 'score', threshold: this.LEVEL_THRESHOLDS[currentLevel - 1], description: `达到等级${currentLevel}` },
        earned: true,
        earnedDate: new Date()
      });
    }

    // 基于学习连续天数生成徽章
    if (userProgress.learningStreak >= 30) {
      dynamicBadges.push({
        id: 'streak_master',
        name: '坚持大师',
        description: '连续学习30天',
        icon: '🔥',
        condition: { type: 'streak', threshold: 30, description: '连续学习30天' },
        earned: true,
        earnedDate: new Date()
      });
    }

    return dynamicBadges;
  }

  // 计算学习效率
  static calculateLearningEfficiency(userProgress: UserProgress): {
    accuracy: number;
    speed: number;
    consistency: number;
    overall: number;
  } {
    const characterProgresses = Object.values(userProgress.characterProgress);
    
    if (characterProgresses.length === 0) {
      return { accuracy: 0, speed: 0, consistency: 0, overall: 0 };
    }

    // 计算准确率
    const totalAttempts = characterProgresses.reduce((sum, p) => sum + p.attempts, 0);
    const totalCorrect = characterProgresses.reduce((sum, p) => sum + p.correctCount, 0);
    const accuracy = totalAttempts > 0 ? (totalCorrect / totalAttempts) * 100 : 0;

    // 计算学习速度（字符数/分钟）
    const totalTime = characterProgresses.reduce((sum, p) => sum + p.timeSpent, 0);
    const speed = totalTime > 0 ? (characterProgresses.length / (totalTime / 60)) : 0;

    // 计算一致性（基于学习连续天数）
    const consistency = Math.min((userProgress.learningStreak / 7) * 100, 100);

    // 综合评分
    const overall = (accuracy * 0.4 + Math.min(speed * 10, 100) * 0.3 + consistency * 0.3);

    return {
      accuracy: Math.round(accuracy),
      speed: Math.round(speed * 100) / 100,
      consistency: Math.round(consistency),
      overall: Math.round(overall)
    };
  }

  // 生成学习建议
  static generateLearningRecommendations(userProgress: UserProgress): string[] {
    const recommendations: string[] = [];
    const efficiency = this.calculateLearningEfficiency(userProgress);
    
    // 基于准确率给出建议
    if (efficiency.accuracy < 70) {
      recommendations.push('建议多练习基础汉字，提高准确率');
      recommendations.push('每个汉字多练习几次，加深记忆');
    } else if (efficiency.accuracy > 90) {
      recommendations.push('准确率很高！可以尝试更难的内容');
    }

    // 基于学习连续天数给出建议
    if (userProgress.learningStreak < 3) {
      recommendations.push('试着每天都学习一点，养成好习惯');
    } else if (userProgress.learningStreak >= 7) {
      recommendations.push('坚持学习的习惯很棒！继续保持');
    }

    // 基于学习进度给出建议
    const masteredCount = Object.values(userProgress.characterProgress)
      .filter(p => p.mastered).length;
    if (masteredCount < 5) {
      recommendations.push('专注于掌握基础汉字，打好基础');
    } else if (masteredCount >= 10) {
      recommendations.push('可以开始学习更多词语组合了');
    }

    // 基于总分给出建议
    if (userProgress.totalScore < 100) {
      recommendations.push('多参与游戏活动，让学习更有趣');
    }

    return recommendations.slice(0, 3); // 最多返回3个建议
  }

  // 奖励动画数据
  static getRewardAnimation(points: number): {
    type: 'small' | 'medium' | 'large' | 'special';
    duration: number;
    effects: string[];
  } {
    if (points >= 50) {
      return {
        type: 'special',
        duration: 2000,
        effects: ['fireworks', 'stars', 'confetti']
      };
    } else if (points >= 25) {
      return {
        type: 'large',
        duration: 1500,
        effects: ['stars', 'sparkles']
      };
    } else if (points >= 10) {
      return {
        type: 'medium',
        duration: 1000,
        effects: ['sparkles']
      };
    } else {
      return {
        type: 'small',
        duration: 500,
        effects: ['glow']
      };
    }
  }
}

// 游戏化Hook
import { useCallback } from 'react';
import { useAppStore } from '../store/useAppStore';

export const useGameMechanics = () => {
  const store = useAppStore();

  const awardPoints = useCallback((
    points: number, 
    reason: string = '',
    playAnimation: boolean = true
  ) => {
    store.addScore(points);
    
    // 检查是否解锁新徽章
    const newBadges = GameMechanics.checkBadgeConditions(store.userProgress);
    newBadges.forEach(badge => {
      store.awardBadge(badge.id);
    });

    // 更新等级
    const newLevel = GameMechanics.calculateLevel(store.userProgress.totalScore + points);
    if (newLevel > store.userProgress.currentLevel) {
      store.updateSettings({ difficulty: newLevel >= 3 ? 'medium' : 'easy' });
    }

    return {
      newBadges,
      levelUp: newLevel > store.userProgress.currentLevel,
      animation: playAnimation ? GameMechanics.getRewardAnimation(points) : null
    };
  }, [store]);

  const calculateAnswerReward = useCallback((
    isCorrect: boolean,
    attempts: number,
    timeSpent: number
  ) => {
    const currentStreak = store.learningStats.currentStreak;
    return GameMechanics.calculateAnswerScore(isCorrect, attempts, currentStreak, timeSpent);
  }, [store.learningStats.currentStreak]);

  const getLearningRecommendations = useCallback(() => {
    return GameMechanics.generateLearningRecommendations(store.userProgress);
  }, [store.userProgress]);

  const getLearningEfficiency = useCallback(() => {
    return GameMechanics.calculateLearningEfficiency(store.userProgress);
  }, [store.userProgress]);

  const getNextLevelProgress = useCallback(() => {
    return GameMechanics.getScoreToNextLevel(store.userProgress.totalScore);
  }, [store.userProgress.totalScore]);

  return {
    awardPoints,
    calculateAnswerReward,
    getLearningRecommendations,
    getLearningEfficiency,
    getNextLevelProgress,
    currentLevel: GameMechanics.calculateLevel(store.userProgress.totalScore),
    scoreRules: GameMechanics.SCORE_RULES
  };
};