// 使用扩展数据库的入口文件
export {
  expandedCharacters as sampleCharacters,
  expandedWords as sampleWords,
  expandedLessons as sampleLessons,
  getExpandedCharacterById as getCharacterById,
  getExpandedWordById as getWordById,
  getExpandedLessonById as getLessonById,
  getExpandedCharactersByCategory as getCharactersByCategory,
  getExpandedWordsByCategory as getWordsByCategory,
  getExpandedLessonsByDifficulty as getLessonsByDifficulty,
  getExpandedAvailableLessons as getAvailableLessons,
  getRandomCharacters,
  getRandomWords,
  getDataStats
} from './expandedData';