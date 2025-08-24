import React from 'react';
import { useNavigate } from 'react-router-dom';

interface Lesson {
  id: string;
  title: string;
  description: string;
  characters: string[];
  icon: string;
  difficulty: string;
  completed: boolean;
}

const lessons: Lesson[] = [
  {
    id: 'basic-1',
    title: '基础汉字 1',
    description: '学习最基本的汉字：人、口、手、大、小',
    characters: ['人', '口', '手', '大', '小'],
    icon: '🌱',
    difficulty: '入门',
    completed: false
  },
  {
    id: 'basic-2',
    title: '基础汉字 2',
    description: '学习常用汉字：天、地、水、火、山',
    characters: ['天', '地', '水', '火', '山'],
    icon: '🌿',
    difficulty: '入门',
    completed: false
  },
  {
    id: 'animals',
    title: '动物世界',
    description: '认识各种动物的汉字：猫、狗、鸟、鱼、马',
    characters: ['猫', '狗', '鸟', '鱼', '马'],
    icon: '🐶',
    difficulty: '简单',
    completed: false
  },
  {
    id: 'family',
    title: '家庭成员',
    description: '学习家庭成员的汉字：爸爸、妈妈、爷爷、奶奶',
    characters: ['爸爸', '妈妈', '爷爷', '奶奶'],
    icon: '👨‍👩‍👧‍👦',
    difficulty: '简单',
    completed: false
  },
  {
    id: 'colors',
    title: '缤纷颜色',
    description: '学习各种颜色的汉字：红、蓝、绿、黄、黑、白',
    characters: ['红', '蓝', '绿', '黄', '黑', '白'],
    icon: '🌈',
    difficulty: '中等',
    completed: false
  },
  {
    id: 'numbers',
    title: '数字世界',
    description: '学习数字汉字：一、二、三、四、五、六、七、八、九、十',
    characters: ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'],
    icon: '🔢',
    difficulty: '中等',
    completed: false
  }
];

const SimpleLessonsPage: React.FC = () => {
  const navigate = useNavigate();

  const handleLessonStart = (lessonId: string) => {
    console.log(`开始课程: ${lessonId}`);
    // 这里可以导航到具体的课程游戏
    navigate('/games');
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case '入门':
        return 'bg-green-100 text-green-800';
      case '简单':
        return 'bg-blue-100 text-blue-800';
      case '中等':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
        <div className="text-6xl mb-4">📚</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          中文学习课程
        </h2>
        <p className="text-gray-600">
          从基础开始，逐步学习汉字和词语
        </p>
      </div>

      {/* 学习进度 */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">📈 学习进度</h3>
        <div className="bg-gray-200 rounded-full h-3 mb-2">
          <div className="bg-blue-500 h-3 rounded-full" style={{ width: '15%' }}></div>
        </div>
        <p className="text-sm text-gray-600">已完成1/6个课程</p>
      </div>

      {/* 课程列表 */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-white text-center">📜 课程列表</h3>
        {lessons.map((lesson, index) => (
          <div
            key={lesson.id}
            className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all duration-300"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center mb-2">
                  <span className="text-2xl mr-3">{lesson.icon}</span>
                  <h4 className="text-lg font-bold text-gray-800">
                    {lesson.title}
                  </h4>
                  <span className={`ml-3 px-2 py-1 rounded-full text-xs font-medium ${
                    getDifficultyColor(lesson.difficulty)
                  }`}>
                    {lesson.difficulty}
                  </span>
                </div>
                <p className="text-gray-600 mb-3">{lesson.description}</p>
                
                {/* 汉字预览 */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {lesson.characters.map((char, charIndex) => (
                    <span
                      key={charIndex}
                      className="bg-blue-50 text-blue-800 px-3 py-1 rounded-lg text-lg font-medium"
                    >
                      {char}
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="ml-4">
                <button
                  onClick={() => handleLessonStart(lesson.id)}
                  className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                >
                  {lesson.completed ? '复习' : '开始学习'}
                </button>
              </div>
            </div>
            
            {/* 进度条 */}
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>进度</span>
                <span>{lesson.completed ? '100%' : '0%'}</span>
              </div>
              <div className="bg-gray-200 rounded-full h-2 mt-1">
                <div 
                  className="bg-green-500 h-2 rounded-full transition-all duration-300" 
                  style={{ width: lesson.completed ? '100%' : '0%' }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 返回首页按钮 */}
      <div className="text-center">
        <button 
          onClick={() => navigate('/')}
          className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors"
        >
          返回首页
        </button>
      </div>
    </div>
  );
};

export default SimpleLessonsPage;