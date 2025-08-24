import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// 导入游戏组件
import SimpleFlashcardGame from '../games/SimpleFlashcardGame';
import SimplePictureWordGame from '../games/SimplePictureWordGame';
import FillBlankGame from '../games/FillBlankGame';
import StrokePractice from '../games/StrokePractice';

interface GameInfo {
  id: string;
  title: string;
  description: string;
  icon: string;
  difficulty: string;
  component: React.ComponentType;
}

const games: GameInfo[] = [
  {
    id: 'flashcard',
    title: '互动字卡',
    description: '通过字卡学习汉字发音和含义',
    icon: '🃏',
    difficulty: '简单',
    component: SimpleFlashcardGame
  },
  {
    id: 'picture-word',
    title: '看图识词',
    description: '根据图片选择正确的汉字',
    icon: '🖼️',
    difficulty: '简单',
    component: SimplePictureWordGame
  },
  {
    id: 'fill-blank',
    title: '趣味填空',
    description: '在句子中填入正确的汉字',
    icon: '📝',
    difficulty: '中等',
    component: FillBlankGame
  },
  {
    id: 'stroke-practice',
    title: '笔画练习',
    description: '学习汉字的正确笔画顺序',
    icon: '✏️',
    difficulty: '中等',
    component: StrokePractice
  }
];

const SimpleGamesPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedGame, setSelectedGame] = useState<string | null>(null);

  const handleGameSelect = (gameId: string) => {
    setSelectedGame(gameId);
  };

  const handleBackToGames = () => {
    setSelectedGame(null);
  };

  // 如果选择了游戏，显示游戏组件
  if (selectedGame) {
    const game = games.find(g => g.id === selectedGame);
    if (game) {
      const GameComponent = game.component;
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white rounded-lg p-4 shadow-lg">
            <h2 className="text-xl font-bold text-gray-800">{game.title}</h2>
            <button
              onClick={handleBackToGames}
              className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
            >
              返回游戏列表
            </button>
          </div>
          <GameComponent />
        </div>
      );
    }
  }

  // 显示游戏列表
  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
        <div className="text-6xl mb-4">🎮</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          趣味学习游戏
        </h2>
        <p className="text-gray-600">
          选择你喜欢的游戏开始学习汉字吧！
        </p>
      </div>

      {/* 游戏列表 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {games.map((game) => (
          <div
            key={game.id}
            className="bg-white rounded-2xl shadow-lg p-6 cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            onClick={() => handleGameSelect(game.id)}
          >
            <div className="text-center">
              <div className="text-4xl mb-3">{game.icon}</div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">
                {game.title}
              </h3>
              <p className="text-sm text-gray-600 mb-3">
                {game.description}
              </p>
              <div className="flex items-center justify-between">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  game.difficulty === '简单' 
                    ? 'bg-green-100 text-green-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {game.difficulty}
                </span>
                <button className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-600 transition-colors">
                  开始游戏
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 返回首页按钮 */}
      <div className="text-center">
        <button 
          onClick={() => navigate('/')}
          className="bg-purple-500 text-white px-6 py-3 rounded-lg hover:bg-purple-600 transition-colors"
        >
          返回首页
        </button>
      </div>
    </div>
  );
};

export default SimpleGamesPage;