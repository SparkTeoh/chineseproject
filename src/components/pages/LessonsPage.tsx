import React from 'react';
import { useNavigate } from 'react-router-dom';

const LessonsPage: React.FC = () => {
  const navigate = useNavigate();

  const lessons = [
    {
      id: 1,
      title: '基础汉字',
      description: '学习最常用的汉字',
      icon: '📚',
      status: '可学习'
    },
    {
      id: 2,
      title: '动物汉字',
      description: '学习各种动物的名称',
      icon: '🐱',
      status: '即将开放'
    },
    {
      id: 3,
      title: '颜色汉字',
      description: '学习各种颜色的名称',
      icon: '🎨',
      status: '即将开放'
    }
  ];

  const handleLessonClick = (lessonId: number) => {
    if (lessonId === 1) {
      console.log(`开始学习课程 ${lessonId}`);
      alert('字卡学习功能即将开放！请先去游戏页面体验其他功能。');
    } else {
      alert('该课程正在开发中，请期待！');
    }
  };

  return (
    <div className="space-y-6 pb-24">
      <h1 className="text-2xl font-bold text-white text-center mb-6">📚 课程学习</h1>
      
      {/* 学习进度 */}
      <div className="card bg-gradient-to-r from-blue-50 to-purple-50">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-gray-800 mb-1">学习进度</h3>
            <p className="text-sm text-gray-600">已完成 0 / {lessons.length} 课程</p>
          </div>
          <div className="text-4xl">📊</div>
        </div>
        <div className="bg-gray-200 rounded-full h-3">
          <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full" style={{width: '0%'}}></div>
        </div>
      </div>

      {/* 课程列表 */}
      <div className="space-y-4">
        {lessons.map((lesson) => (
          <button
            key={lesson.id}
            className={`card w-full text-left transition-all duration-200 ${
              lesson.status === '可学习' 
                ? 'hover:shadow-lg hover:scale-[1.02] cursor-pointer' 
                : 'opacity-60 cursor-not-allowed'
            }`}
            onClick={() => handleLessonClick(lesson.id)}
          >
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl flex items-center justify-center text-white text-2xl">
                {lesson.icon}
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-lg text-gray-800 mb-1">{lesson.title}</h4>
                <p className="text-sm text-gray-600 mb-2">{lesson.description}</p>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  lesson.status === '可学习' 
                    ? 'bg-green-100 text-green-600' 
                    : 'bg-gray-100 text-gray-500'
                }`}>
                  {lesson.status}
                </span>
              </div>
              {lesson.status === '可学习' && (
                <div className="text-blue-500">
                  ▶️
                </div>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default LessonsPage;
