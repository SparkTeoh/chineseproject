import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAudio } from '../../services/AudioManager';
import { useGameMechanics } from '../../services/GameMechanics';
import { useAppStore } from '../../store/useAppStore';
import { sampleCharacters, getCharacterById } from '../../data/sampleData';
import { Character, StrokeData } from '../../types';

interface StrokePracticeProps {
  onComplete?: (score: number) => void;
  onExit?: () => void;
}

interface Point {
  x: number;
  y: number;
}

interface Stroke {
  points: Point[];
  order: number;
  completed: boolean;
}

const StrokePractice: React.FC<StrokePracticeProps> = ({ onComplete, onExit }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { playCharacterAudio, playSuccessSound, playErrorSound } = useAudio();
  const { awardPoints, calculateAnswerReward } = useGameMechanics();
  const { updateCharacterProgress } = useAppStore();
  
  const [currentCharacterIndex, setCurrentCharacterIndex] = useState(0);
  const [currentStrokeIndex, setCurrentStrokeIndex] = useState(0);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawnStrokes, setDrawnStrokes] = useState<Stroke[]>([]);
  const [currentPath, setCurrentPath] = useState<Point[]>([]);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());
  const [showHint, setShowHint] = useState(true);
  const [strokeFeedback, setStrokeFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [completedCount, setCompletedCount] = useState(0);

  const currentCharacter = sampleCharacters[currentCharacterIndex];
  const totalCharacters = sampleCharacters.length;
  const currentStroke = currentCharacter.strokes[currentStrokeIndex];
  const totalStrokes = currentCharacter.strokes.length;

  // Canvas 设置
  const canvasSize = 300;
  const strokeWidth = 8;
  const hintColor = '#e5e7eb';
  const drawnColor = '#3b82f6';
  const correctColor = '#10b981';
  const errorColor = '#ef4444';

  // 初始化Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 设置Canvas属性
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = strokeWidth;
    
    drawCanvas();
  }, [currentCharacterIndex, currentStrokeIndex, drawnStrokes, showHint]);

  // 绘制Canvas内容
  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    // 清空画布
    ctx.clearRect(0, 0, canvasSize, canvasSize);

    // 绘制网格
    drawGrid(ctx);

    // 绘制汉字轮廓（淡色提示）
    if (showHint) {
      drawCharacterOutline(ctx);
    }

    // 绘制已完成的笔画
    drawnStrokes.forEach((stroke, index) => {
      if (stroke.completed) {
        ctx.strokeStyle = correctColor;
        ctx.globalAlpha = 0.8;
        drawStrokePath(ctx, stroke.points);
        ctx.globalAlpha = 1;
      }
    });

    // 绘制当前笔画提示
    if (currentStroke && showHint) {
      ctx.strokeStyle = hintColor;
      ctx.globalAlpha = 0.5;
      drawStrokeHint(ctx, currentStroke);
      ctx.globalAlpha = 1;
    }

    // 绘制当前绘制路径
    if (currentPath.length > 0) {
      ctx.strokeStyle = drawnColor;
      drawStrokePath(ctx, currentPath);
    }
  }, [currentStroke, drawnStrokes, currentPath, showHint]);

  // 绘制网格
  const drawGrid = (ctx: CanvasRenderingContext2D) => {
    ctx.strokeStyle = '#f3f4f6';
    ctx.lineWidth = 1;
    
    // 绘制九宫格
    const gridSize = canvasSize / 3;
    for (let i = 1; i < 3; i++) {
      // 垂直线
      ctx.beginPath();
      ctx.moveTo(i * gridSize, 0);
      ctx.lineTo(i * gridSize, canvasSize);
      ctx.stroke();
      
      // 水平线
      ctx.beginPath();
      ctx.moveTo(0, i * gridSize);
      ctx.lineTo(canvasSize, i * gridSize);
      ctx.stroke();
    }
    
    // 中心十字线
    ctx.strokeStyle = '#e5e7eb';
    ctx.beginPath();
    ctx.moveTo(canvasSize / 2, 0);
    ctx.lineTo(canvasSize / 2, canvasSize);
    ctx.moveTo(0, canvasSize / 2);
    ctx.lineTo(canvasSize, canvasSize / 2);
    ctx.stroke();
    
    ctx.lineWidth = strokeWidth;
  };

  // 绘制汉字轮廓
  const drawCharacterOutline = (ctx: CanvasRenderingContext2D) => {
    ctx.strokeStyle = '#f9fafb';
    ctx.lineWidth = 20;
    ctx.globalAlpha = 0.3;
    
    // 在中心绘制汉字
    ctx.font = 'bold 180px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeText(currentCharacter.char, canvasSize / 2, canvasSize / 2);
    
    ctx.lineWidth = strokeWidth;
    ctx.globalAlpha = 1;
  };

  // 绘制笔画提示
  const drawStrokeHint = (ctx: CanvasRenderingContext2D, stroke: StrokeData) => {
    // 简化的笔画路径绘制
    const path = parseStrokePath(stroke.path);
    if (path.length > 0) {
      drawStrokePath(ctx, path);
      
      // 绘制起点标记
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(path[0].x, path[0].y, 6, 0, 2 * Math.PI);
      ctx.fill();
      
      // 绘制方向箭头
      if (path.length > 1) {
        drawDirectionArrow(ctx, path[0], path[Math.floor(path.length / 2)]);
      }
    }
  };

  // 解析SVG路径为点数组（简化版）
  const parseStrokePath = (pathString: string): Point[] => {
    // 这里实现简化的SVG路径解析
    // 实际项目中可能需要更复杂的SVG路径解析库
    const points: Point[] = [];
    
    // 从路径字符串中提取坐标（简化处理）
    const matches = pathString.match(/(\d+),(\d+)/g);
    if (matches) {
      matches.forEach(match => {
        const [x, y] = match.split(',').map(Number);
        points.push({ 
          x: (x / 100) * canvasSize, 
          y: (y / 100) * canvasSize 
        });
      });
    }
    
    return points;
  };

  // 绘制笔画路径
  const drawStrokePath = (ctx: CanvasRenderingContext2D, points: Point[]) => {
    if (points.length < 2) return;
    
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    
    ctx.stroke();
  };

  // 绘制方向箭头
  const drawDirectionArrow = (ctx: CanvasRenderingContext2D, start: Point, end: Point) => {
    const angle = Math.atan2(end.y - start.y, end.x - start.x);
    const arrowLength = 15;
    const arrowAngle = Math.PI / 6;
    
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    
    const midX = (start.x + end.x) / 2;
    const midY = (start.y + end.y) / 2;
    
    ctx.beginPath();
    ctx.moveTo(
      midX - arrowLength * Math.cos(angle - arrowAngle),
      midY - arrowLength * Math.sin(angle - arrowAngle)
    );
    ctx.lineTo(midX, midY);
    ctx.lineTo(
      midX - arrowLength * Math.cos(angle + arrowAngle),
      midY - arrowLength * Math.sin(angle + arrowAngle)
    );
    ctx.stroke();
    
    ctx.lineWidth = strokeWidth;
  };

  // 获取鼠标/触摸位置
  const getEventPos = (e: React.MouseEvent | React.TouchEvent): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    let clientX, clientY;
    
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  // 开始绘制
  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const pos = getEventPos(e);
    setCurrentPath([pos]);
    setStartTime(Date.now());
  };

  // 绘制中
  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    
    const pos = getEventPos(e);
    setCurrentPath(prev => [...prev, pos]);
  };

  // 结束绘制
  const endDrawing = () => {
    if (!isDrawing || currentPath.length === 0) return;
    
    setIsDrawing(false);
    checkStroke();
  };

  // 检查笔画是否正确
  const checkStroke = async () => {
    setAttempts(prev => prev + 1);
    const timeSpent = (Date.now() - startTime) / 1000;
    
    // 简化的笔画检查逻辑
    const isCorrect = currentPath.length > 5; // 简单的长度检查
    
    setStrokeFeedback(isCorrect ? 'correct' : 'incorrect');
    
    if (isCorrect) {
      await playSuccessSound();
      
      // 添加到已完成笔画
      const newStroke: Stroke = {
        points: [...currentPath],
        order: currentStrokeIndex,
        completed: true
      };
      
      setDrawnStrokes(prev => [...prev, newStroke]);
      
      // 计算得分
      const points = calculateAnswerReward(true, attempts, timeSpent) + 5;
      awardPoints(points, `完成笔画 ${currentStrokeIndex + 1}`);
      setScore(prev => prev + points);
      
      // 进入下一笔画
      setTimeout(() => {
        if (currentStrokeIndex < totalStrokes - 1) {
          setCurrentStrokeIndex(prev => prev + 1);
          setCurrentPath([]);
          setStrokeFeedback(null);
          setAttempts(0);
        } else {
          // 完成整个汉字
          completeCharacter();
        }
      }, 1500);
      
    } else {
      await playErrorSound();
      
      setTimeout(() => {
        setCurrentPath([]);
        setStrokeFeedback(null);
        setStartTime(Date.now());
      }, 1000);
    }
  };

  // 完成汉字
  const completeCharacter = async () => {
    const totalTime = (Date.now() - startTime) / 1000;
    updateCharacterProgress(currentCharacter.id, true, totalTime);
    
    const bonusPoints = 20; // 完成整个汉字的奖励
    awardPoints(bonusPoints, `完成汉字"${currentCharacter.char}"书写`);
    setScore(prev => prev + bonusPoints);
    
    setTimeout(() => {
      if (currentCharacterIndex < totalCharacters - 1) {
        nextCharacter();
      } else {
        onComplete?.(score);
      }
    }, 2000);
  };

  // 下一个汉字
  const nextCharacter = () => {
    setCurrentCharacterIndex(prev => prev + 1);
    setCurrentStrokeIndex(0);
    setDrawnStrokes([]);
    setCurrentPath([]);
    setStrokeFeedback(null);
    setAttempts(0);
    setCompletedCount(prev => prev + 1);
  };

  // 重置当前笔画
  const resetStroke = () => {
    setCurrentPath([]);
    setStrokeFeedback(null);
    setStartTime(Date.now());
  };

  // 切换提示显示
  const toggleHint = () => {
    setShowHint(prev => !prev);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-400 via-red-500 to-pink-600 p-4">
      <div className="max-w-4xl mx-auto">
        {/* 游戏头部 */}
        <div className="flex justify-between items-center mb-6">
          <button onClick={onExit} className="btn-secondary text-sm">
            ← 退出
          </button>
          
          <div className="text-center">
            <div className="text-white text-lg font-bold">
              笔画练习 {currentCharacterIndex + 1}/{totalCharacters}
            </div>
            <div className="text-white opacity-80 text-sm">
              汉字: {currentCharacter.char} | 笔画: {currentStrokeIndex + 1}/{totalStrokes}
            </div>
            <div className="text-white opacity-80 text-sm">
              得分: {score}
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-white text-sm">已完成: {completedCount}</div>
          </div>
        </div>

        {/* 进度条 */}
        <div className="bg-white bg-opacity-20 rounded-full h-2 mb-8">
          <motion.div
            className="bg-white rounded-full h-full"
            initial={{ width: 0 }}
            animate={{ 
              width: `${((currentCharacterIndex * totalStrokes + currentStrokeIndex + 1) / (totalCharacters * 5)) * 100}%` 
            }}
            transition={{ duration: 0.5 }}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 练习区域 */}
          <div className="card bg-white rounded-3xl p-6">
            <div className="text-center mb-4">
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                ✏️ 书写练习
              </h3>
              <p className="text-gray-600 text-sm">
                按照笔画顺序描摹汉字 "{currentCharacter.char}"
              </p>
            </div>

            {/* Canvas 绘图区 */}
            <div className="flex justify-center mb-4">
              <div className="relative">
                <canvas
                  ref={canvasRef}
                  width={canvasSize}
                  height={canvasSize}
                  className="border-2 border-gray-200 rounded-xl cursor-crosshair"
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={endDrawing}
                  onMouseLeave={endDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={endDrawing}
                />
                
                {/* 反馈覆盖层 */}
                <AnimatePresence>
                  {strokeFeedback && (
                    <motion.div
                      className={`absolute inset-0 rounded-xl flex items-center justify-center ${
                        strokeFeedback === 'correct' 
                          ? 'bg-green-500 bg-opacity-80' 
                          : 'bg-red-500 bg-opacity-80'
                      }`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <div className="text-white text-center">
                        <div className="text-4xl mb-2">
                          {strokeFeedback === 'correct' ? '✅' : '❌'}
                        </div>
                        <div className="text-lg font-bold">
                          {strokeFeedback === 'correct' ? '太棒了！' : '再试一次'}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* 控制按钮 */}
            <div className="flex gap-3 justify-center">
              <motion.button
                className="btn-secondary text-sm"
                onClick={toggleHint}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {showHint ? '👁️ 隐藏提示' : '💡 显示提示'}
              </motion.button>
              
              <motion.button
                className="btn-secondary text-sm"
                onClick={resetStroke}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                🔄 重新描摹
              </motion.button>
            </div>
          </div>

          {/* 信息区域 */}
          <div className="space-y-6">
            {/* 汉字信息 */}
            <div className="card bg-white rounded-3xl p-6">
              <div className="text-center">
                <div className="text-6xl font-bold text-blue-600 mb-4">
                  {currentCharacter.char}
                </div>
                <div className="space-y-2">
                  <div className="text-xl text-gray-700 font-bold">
                    {currentCharacter.pinyin}
                  </div>
                  <div className="text-lg text-gray-600">
                    {currentCharacter.meaning}
                  </div>
                </div>
                
                <motion.button
                  className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-xl text-sm"
                  onClick={() => playCharacterAudio(currentCharacter.audioUrl)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  🔊 听发音
                </motion.button>
              </div>
            </div>

            {/* 当前笔画信息 */}
            <div className="card bg-white rounded-3xl p-6">
              <h4 className="text-lg font-bold text-gray-800 mb-4">
                当前笔画: {currentStrokeIndex + 1}/{totalStrokes}
              </h4>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">笔画方向:</span>
                  <span className="font-bold text-blue-600">
                    {currentStroke?.direction || '横'}
                  </span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">书写顺序:</span>
                  <span className="font-bold text-green-600">
                    第 {currentStroke?.order || 1} 笔
                  </span>
                </div>
              </div>
              
              {/* 笔画进度 */}
              <div className="mt-4">
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>笔画进度</span>
                  <span>{drawnStrokes.filter(s => s.completed).length}/{totalStrokes}</span>
                </div>
                <div className="bg-gray-200 rounded-full h-2">
                  <motion.div
                    className="bg-green-500 rounded-full h-full"
                    initial={{ width: 0 }}
                    animate={{ 
                      width: `${(drawnStrokes.filter(s => s.completed).length / totalStrokes) * 100}%` 
                    }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              </div>
            </div>

            {/* 书写提示 */}
            <div className="card bg-gradient-to-r from-yellow-50 to-orange-50 rounded-3xl p-6 border-l-4 border-yellow-400">
              <div className="flex items-start space-x-3">
                <div className="text-2xl">📝</div>
                <div>
                  <h4 className="font-bold text-yellow-800 mb-2">书写要点</h4>
                  <ul className="text-yellow-700 text-sm space-y-1">
                    <li>• 按照笔画顺序书写</li>
                    <li>• 注意起笔和收笔位置</li>
                    <li>• 保持字形端正美观</li>
                    <li>• 笔画要连贯流畅</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StrokePractice;