import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface GameTransitionProps {
  children: React.ReactNode;
  gameKey: string; // 用于标识不同游戏的唯一键
  direction?: 'left' | 'right' | 'up' | 'down';
}

const GameTransition: React.FC<GameTransitionProps> = ({ 
  children, 
  gameKey, 
  direction = 'right' 
}) => {
  const variants = {
    initial: {
      x: direction === 'left' ? -100 : direction === 'right' ? 100 : 0,
      y: direction === 'up' ? -100 : direction === 'down' ? 100 : 0,
      opacity: 0,
      scale: 0.8
    },
    animate: {
      x: 0,
      y: 0,
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: "easeOut"
      }
    },
    exit: {
      x: direction === 'left' ? 100 : direction === 'right' ? -100 : 0,
      y: direction === 'up' ? 100 : direction === 'down' ? -100 : 0,
      opacity: 0,
      scale: 0.8,
      transition: {
        duration: 0.3,
        ease: "easeIn"
      }
    }
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={gameKey}
        variants={variants}
        initial="initial"
        animate="animate"
        exit="exit"
        className="w-full h-full"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

export default GameTransition;