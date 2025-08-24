import React from 'react';
import { useNavigate } from 'react-router-dom';

const HomePage: React.FC = () => {
  const navigate = useNavigate();

  const handleStartLearning = () => {
    console.log('开始学习被点击了！');
    navigate('/lessons');
  };

  const handleStartGames = () => {
    console.log('趣味游戏被点击了！');
    navigate('/games');
  };

  return (
    <div className="space-y-6 pb-24">
      {/* 欢迎区域 */}
      <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
        <div className="text-6xl mb-4">👋</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          欢迎回来，小朋友！
        </h2>
        <p className="text-gray-600">
          今天是学习的第 <span className="font-bold text-blue-600">1</span> 天
        </p>
      </div>

      {/* 学习统计 */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl shadow-lg p-6 text-center bg-gradient-to-br from-blue-50 to-blue-100">
          <div className="text-3xl mb-2">⭐</div>
          <div className="text-2xl font-bold text-blue-600">0</div>
          <div className="text-sm text-gray-600">总积分</div>
        </div>
        <div className="bg-white rounded-2xl shadow-lg p-6 text-center bg-gradient-to-br from-green-50 to-green-100">
          <div className="text-3xl mb-2">📝</div>
          <div className="text-2xl font-bold text-green-600">0</div>
          <div className="text-sm text-gray-600">已学内容</div>
        </div>
      </div>

      {/* 快速开始 */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-white text-center">今天想做什么？</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button 
            className="bg-white rounded-2xl shadow-lg p-6 bg-gradient-to-br from-green-400 to-green-600 text-white w-full text-left cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 touch-manipulation no-tap-highlight active:scale-95 touch-feedback game-button"
            onClick={handleStartLearning}
          >
            <div className="text-3xl mb-2">📖</div>
            <h4 className="font-bold text-lg mb-1">开始学习</h4>
            <p className="text-sm opacity-90">新的汉字等着你</p>
          </button>
          <button 
            className="bg-white rounded-2xl shadow-lg p-6 bg-gradient-to-br from-purple-400 to-purple-600 text-white w-full text-left cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 touch-manipulation no-tap-highlight active:scale-95 touch-feedback game-button"
            onClick={handleStartGames}
          >
            <div className="text-3xl mb-2">🎯</div>
            <h4 className="font-bold text-lg mb-1">趣味游戏</h4>
            <p className="text-sm opacity-90">在游戏中学习</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default HomePage;