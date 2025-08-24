import React, { useState } from 'react';
import SimpleFlashcardGame from '../games/SimpleFlashcardGame';
import SimplePictureWordGame from '../games/SimplePictureWordGame';
import LoadingScreen from '../common/LoadingScreen';
import GameTransition from '../common/GameTransition';

const GamesPage: React.FC = () => {
  const [currentGame, setCurrentGame] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const games = [
    {
      id: 'flashcard',
      title: '互动字卡',
      description: '点击字卡学习汉字发音',
      icon: '🃏',
      color: 'from-blue-400 to-blue-600',
      available: true
    },
    {
      id: 'picture-word',
      title: '看图识词',
      description: '根据图片选择正确的词语',
      icon: '🖼️',
      color: 'from-green-400 to-green-600',
      available: true
    },
    {
      id: 'stroke',
      title: '笔顺练习',
      description: '学习汉字的正确笔顺',
      icon: '✍️',
      color: 'from-purple-400 to-purple-600',
      available: false
    },
    {
      id: 'fill-blank',
      title: '趣味填空',
      description: '在句子中填入正确的汉字',
      icon: '🧩',
      color: 'from-yellow-400 to-orange-500',
      available: false
    },
    {
      id: 'story',
      title: '我的故事',
      description: '创作自己的中文故事',
      icon: '📚',
      color: 'from-pink-400 to-red-500',
      available: false
    },
    {
      id: 'record',
      title: '录音朗读',
      description: '练习汉字和词语的发音',
      icon: '🎤',
      color: 'from-indigo-400 to-purple-600',
      available: false
    }
  ];

  const handleGameStart = (gameId: string, available: boolean) => {
    if (!available) {
      alert('该游戏正在开发中，请期待！');
      return;
    }

    console.log(`开始游戏: ${gameId}`);
    setIsLoading(true);
    
    // 模拟加载时间
    setTimeout(() => {
      setIsLoading(false);
      setCurrentGame(gameId);
    }, 1000);
  };

  const handleGameExit = () => {
    setCurrentGame(null);
  };

  // 如果正在加载，显示加载界面
  if (isLoading) {
    return (
      <GameTransition gameKey="loading" direction="up">
        <LoadingScreen message="正在加载游戏..." />
      </GameTransition>
    );
  }

  // 如果选择了游戏，显示游戏组件
  if (currentGame === 'flashcard') {
    return (
      <GameTransition gameKey="flashcard" direction="right">
        <SimpleFlashcardGame onExit={handleGameExit} />
      </GameTransition>
    );
  }
  
  if (currentGame === 'picture-word') {
    return (
      <GameTransition gameKey="picture-word" direction="left">
        <SimplePictureWordGame onExit={handleGameExit} />
      </GameTransition>
    );
  }

  return (
    <GameTransition gameKey="games-list" direction="down">
      <div className="space-y-6 pb-24">
        <h1 className="text-2xl font-bold text-white text-center mb-6">🎮 趣味游戏</h1>
        
        {/* 游戏统计 */}
        <div className="card bg-gradient-to-r from-yellow-50 to-orange-50">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-800 mb-1">游戏统计</h3>
              <p className="text-sm text-gray-600">已解锁 2 / {games.length} 个游戏</p>
            </div>
            <div className="text-4xl">🏆</div>
          </div>
        </div>

        {/* 游戏列表 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {games.map((game) => (
            <button
              key={game.id}
              className={`card text-left transition-all duration-200 touch-manipulation no-tap-highlight ${
                game.available 
                  ? 'hover:shadow-lg hover:scale-[1.02] cursor-pointer active:scale-95 touch-feedback' 
                  : 'opacity-60 cursor-not-allowed'
              }`}
              style={{ minHeight: '200px' }}
              onClick={() => handleGameStart(game.id, game.available)}
            >
              <div className={`w-full h-32 bg-gradient-to-br ${game.color} rounded-xl mb-4 flex items-center justify-center text-4xl text-white relative overflow-hidden`}>
                {game.icon}
                {!game.available && (
                  <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                    <span className="text-white text-sm font-bold bg-black bg-opacity-60 px-2 py-1 rounded">
                      即将开放
                    </span>
                  </div>
                )}
              </div>
              <div>
                <h4 className="font-bold text-lg text-gray-800 mb-1">{game.title}</h4>
                <p className="text-sm text-gray-600">{game.description}</p>
              </div>
            </button>
          ))}
        </div>

        {/* 提示信息 */}
        <div className="card bg-blue-50">
          <div className="flex items-center space-x-3">
            <div className="text-2xl">💡</div>
            <div>
              <h4 className="font-bold text-blue-800 mb-1">学习小贴士</h4>
              <p className="text-sm text-blue-600">每天坚持学习可以获得更多积分和奖励哦！</p>
            </div>
          </div>
        </div>
      </div>
    </GameTransition>
  );
};

export default GamesPage;