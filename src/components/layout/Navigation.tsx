import React from 'react';
import { Link, useLocation } from 'react-router-dom';

interface NavItem {
  path: string;
  icon: string;
  label: string;
  color: string;
}

const navItems: NavItem[] = [
  { path: '/', icon: '🏠', label: '首页', color: 'bg-blue-500' },
  { path: '/lessons', icon: '📚', label: '课程', color: 'bg-green-500' },
  { path: '/games', icon: '🎮', label: '游戏', color: 'bg-purple-500' },
  { path: '/progress', icon: '📊', label: '进度', color: 'bg-yellow-500' },
  { path: '/settings', icon: '⚙️', label: '设置', color: 'bg-gray-500' },
];

const Navigation: React.FC = () => {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white shadow-2xl rounded-t-3xl p-4 z-50">
      <div className="flex justify-around items-center max-w-md mx-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className="clickable flex flex-col items-center relative"
            >
              <div
                className={`
                  w-12 h-12 rounded-2xl flex items-center justify-center text-xl
                  ${isActive ? item.color + ' text-white shadow-lg' : 'bg-gray-100 text-gray-600'}
                `}
              >
                {item.icon}
              </div>
              
              <span 
                className={`
                  text-xs mt-1 font-medium transition-colors duration-200
                  ${isActive ? 'text-gray-800' : 'text-gray-500'}
                `}
              >
                {item.label}
              </span>

              {/* 活跃指示器 */}
              {isActive && (
                <div className="absolute -top-1 w-2 h-2 bg-red-400 rounded-full" />
              )}
            </Link>
          );
        })}
      </div>

      {/* 装饰性边框 */}
      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-12 h-1 bg-gray-300 rounded-full -mt-2"></div>
    </nav>
  );
};

export default Navigation;