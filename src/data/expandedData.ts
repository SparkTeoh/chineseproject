import { Character, Word, Lesson } from '../types';
import { extendedCharactersPart1 } from './extendedCharactersPart1';
import { extendedCharactersPart2 } from './extendedCharactersPart2';
import { extendedWordsPart1 } from './extendedWords';
import { extendedWordsPart2 } from './extendedWordsPart2';

// 合并所有扩展汉字数据 (50个汉字)
export const expandedCharacters: Character[] = [
  ...extendedCharactersPart1,
  ...extendedCharactersPart2
];

// 合并所有扩展词语数据 (100个词语)
export const expandedWords: Word[] = [
  ...extendedWordsPart1,
  ...extendedWordsPart2
];

// 扩展课程数据
export const expandedLessons: Lesson[] = [
  {
    id: 'lesson_1',
    title: '认识基本汉字',
    description: '学习最基础的汉字：人、口、手、大、小',
    characters: ['char_1', 'char_2', 'char_3', 'char_4', 'char_5'],
    words: ['word_1', 'word_2', 'word_3', 'word_4'],
    games: ['flashcard', 'listen_and_select'],
    difficulty: 1,
    estimatedTime: 15,
    prerequisites: []
  },
  {
    id: 'lesson_2',
    title: '认识自然汉字',
    description: '学习关于自然的汉字：水、火、山',
    characters: ['char_6', 'char_7', 'char_8'],
    words: ['word_5', 'word_6', 'word_7', 'word_8'],
    games: ['flashcard', 'listen_and_select', 'picture_to_word'],
    difficulty: 2,
    estimatedTime: 20,
    prerequisites: ['lesson_1']
  },
  {
    id: 'lesson_3',
    title: '数字学习',
    description: '学习数字汉字：一、二、三到十',
    characters: ['char_9', 'char_10', 'char_11', 'char_12', 'char_13', 'char_14', 'char_15', 'char_16', 'char_17', 'char_18'],
    words: ['word_11', 'word_12', 'word_13', 'word_14', 'word_15', 'word_16', 'word_17', 'word_18', 'word_19', 'word_20'],
    games: ['flashcard', 'listen_and_select', 'drag_and_drop'],
    difficulty: 2,
    estimatedTime: 25,
    prerequisites: ['lesson_1']
  },
  {
    id: 'lesson_4',
    title: '家庭成员',
    description: '学习家庭相关汉字：爸、妈、我、你、他',
    characters: ['char_19', 'char_20', 'char_21', 'char_22', 'char_23'],
    words: ['word_21', 'word_22', 'word_23', 'word_24', 'word_25', 'word_26', 'word_86', 'word_87'],
    games: ['flashcard', 'picture_to_word', 'fill_blank'],
    difficulty: 2,
    estimatedTime: 20,
    prerequisites: ['lesson_1']
  },
  {
    id: 'lesson_5',
    title: '天文地理',
    description: '学习天文地理汉字：日、月、土、木',
    characters: ['char_24', 'char_25', 'char_26', 'char_27', 'char_28'],
    words: ['word_31', 'word_32', 'word_33', 'word_71', 'word_72', 'word_89'],
    games: ['flashcard', 'listen_and_select', 'picture_to_word'],
    difficulty: 3,
    estimatedTime: 25,
    prerequisites: ['lesson_2']
  },
  {
    id: 'lesson_6',
    title: '颜色世界',
    description: '学习颜色汉字：白、黑、红、绿',
    characters: ['char_29', 'char_30', 'char_31', 'char_32'],
    words: ['word_37', 'word_38', 'word_71', 'word_72', 'word_74', 'word_75', 'word_76', 'word_77', 'word_93'],
    games: ['flashcard', 'picture_to_word', 'drag_and_drop'],
    difficulty: 3,
    estimatedTime: 30,
    prerequisites: ['lesson_2', 'lesson_5']
  },
  {
    id: 'lesson_7',
    title: '植物花草',
    description: '学习植物汉字：花、草、树、果',
    characters: ['char_33', 'char_34', 'char_35', 'char_36'],
    words: ['word_34', 'word_35', 'word_36', 'word_39', 'word_74', 'word_75', 'word_90'],
    games: ['flashcard', 'picture_to_word', 'fill_blank'],
    difficulty: 3,
    estimatedTime: 25,
    prerequisites: ['lesson_6']
  },
  {
    id: 'lesson_8',
    title: '动物世界',
    description: '学习动物汉字：鱼、鸟、牛、羊、马',
    characters: ['char_38', 'char_39', 'char_40', 'char_41', 'char_42'],
    words: ['word_41', 'word_42', 'word_43', 'word_44', 'word_45', 'word_46', 'word_47', 'word_48', 'word_49', 'word_50'],
    games: ['flashcard', 'listen_and_select', 'picture_to_word'],
    difficulty: 3,
    estimatedTime: 30,
    prerequisites: ['lesson_7']
  },
  {
    id: 'lesson_9',
    title: '交通建筑',
    description: '学习交通建筑汉字：门、车、船',
    characters: ['char_43', 'char_44', 'char_45', 'char_46'],
    words: ['word_51', 'word_52', 'word_53', 'word_54', 'word_55', 'word_56', 'word_57', 'word_59', 'word_60'],
    games: ['flashcard', 'picture_to_word', 'drag_and_drop'],
    difficulty: 3,
    estimatedTime: 25,
    prerequisites: ['lesson_8']
  },
  {
    id: 'lesson_10',
    title: '动作表达',
    description: '学习动作汉字：飞、走、跑、坐',
    characters: ['char_47', 'char_48', 'char_49', 'char_50'],
    words: ['word_61', 'word_62', 'word_64', 'word_65', 'word_66', 'word_67', 'word_68'],
    games: ['flashcard', 'picture_to_word', 'fill_blank'],
    difficulty: 4,
    estimatedTime: 30,
    prerequisites: ['lesson_9']
  },
  {
    id: 'lesson_11',
    title: '成语学习',
    description: '学习简单成语和词组',
    characters: [],
    words: ['word_79', 'word_91', 'word_92', 'word_93', 'word_96', 'word_97', 'word_98'],
    games: ['picture_to_word', 'fill_blank', 'story_builder'],
    difficulty: 4,
    estimatedTime: 35,
    prerequisites: ['lesson_10']
  },
  {
    id: 'lesson_12',
    title: '综合复习',
    description: '复习所有学过的汉字和词语',
    characters: ['char_1', 'char_4', 'char_5', 'char_9', 'char_10', 'char_18', 'char_24', 'char_25', 'char_31', 'char_33'],
    words: ['word_1', 'word_21', 'word_31', 'word_81', 'word_86', 'word_89', 'word_90', 'word_99', 'word_100'],
    games: ['flashcard', 'listen_and_select', 'picture_to_word', 'drag_and_drop', 'fill_blank'],
    difficulty: 5,
    estimatedTime: 40,
    prerequisites: ['lesson_11']
  }
];

// 工具函数 - 扩展版本
export const getExpandedCharacterById = (id: string): Character | undefined => {
  return expandedCharacters.find(char => char.id === id);
};

export const getExpandedWordById = (id: string): Word | undefined => {
  return expandedWords.find(word => word.id === id);
};

export const getExpandedLessonById = (id: string): Lesson | undefined => {
  return expandedLessons.find(lesson => lesson.id === id);
};

export const getExpandedCharactersByCategory = (category: string): Character[] => {
  return expandedCharacters.filter(char => char.category === category);
};

export const getExpandedWordsByCategory = (category: string): Word[] => {
  return expandedWords.filter(word => word.category === category);
};

export const getExpandedLessonsByDifficulty = (difficulty: number): Lesson[] => {
  return expandedLessons.filter(lesson => lesson.difficulty === difficulty);
};

// 获取用户可以学习的课程（基于先决条件）- 扩展版本
export const getExpandedAvailableLessons = (completedLessons: string[]): Lesson[] => {
  return expandedLessons.filter(lesson => {
    return lesson.prerequisites.every(prereq => completedLessons.includes(prereq));
  });
};

// 按难度分类的汉字
export const getCharactersByDifficulty = (difficulty: number): Character[] => {
  return expandedCharacters.filter(char => char.difficulty === difficulty);
};

// 按难度分类的词语
export const getWordsByDifficulty = (difficulty: number): Word[] => {
  return expandedWords.filter(word => word.difficulty === difficulty);
};

// 获取随机汉字（用于游戏）
export const getRandomCharacters = (count: number, excludeIds: string[] = []): Character[] => {
  const availableChars = expandedCharacters.filter(char => !excludeIds.includes(char.id));
  const shuffled = availableChars.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
};

// 获取随机词语（用于游戏）
export const getRandomWords = (count: number, excludeIds: string[] = []): Word[] => {
  const availableWords = expandedWords.filter(word => !excludeIds.includes(word.id));
  const shuffled = availableWords.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
};

// 数据统计
export const getDataStats = () => {
  return {
    totalCharacters: expandedCharacters.length,
    totalWords: expandedWords.length,
    totalLessons: expandedLessons.length,
    categoriesCount: {
      characters: [...new Set(expandedCharacters.map(c => c.category))].length,
      words: [...new Set(expandedWords.map(w => w.category))].length
    },
    difficultyLevels: {
      characters: Math.max(...expandedCharacters.map(c => c.difficulty)),
      words: Math.max(...expandedWords.map(w => w.difficulty)),
      lessons: Math.max(...expandedLessons.map(l => l.difficulty))
    }
  };
};