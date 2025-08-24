import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SimpleFlashcardGame from '../components/games/SimpleFlashcardGame';
import SimplePictureWordGame from '../components/games/SimplePictureWordGame';

// Mock audio manager
vi.mock('../services/AudioManager', () => ({
  useAudio: () => ({
    speak: vi.fn(),
    playSuccessSound: vi.fn(),
    playErrorSound: vi.fn(),
    playClickSound: vi.fn(),
    playEncouragementSound: vi.fn(),
    playCompletionSound: vi.fn(),
  })
}));

// Mock zustand store
vi.mock('../store/useAppStore', () => ({
  useAppStore: () => ({
    addScore: vi.fn(),
    updateCharacterProgress: vi.fn(),
    updateWordProgress: vi.fn(),
    startGame: vi.fn(),
    endGame: vi.fn(),
    updateGameScore: vi.fn(),
  })
}));

// Mock framer-motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }: any) => children,
}));

describe('SimpleFlashcardGame', () => {
  const mockOnExit = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the game with initial character', () => {
    render(<SimpleFlashcardGame onExit={mockOnExit} />);
    
    // 检查是否显示了第一个汉字
    expect(screen.getByText('人')).toBeInTheDocument();
    expect(screen.getByText('rén')).toBeInTheDocument();
    expect(screen.getByText('人类')).toBeInTheDocument();
  });

  it('displays control buttons in learn mode', () => {
    render(<SimpleFlashcardGame onExit={mockOnExit} />);
    
    expect(screen.getByText('🔊 再听一遍')).toBeInTheDocument();
    expect(screen.getByText('🎯 开始测验')).toBeInTheDocument();
  });

  it('shows exit button and progress', () => {
    render(<SimpleFlashcardGame onExit={mockOnExit} />);
    
    expect(screen.getByText('退出')).toBeInTheDocument();
    expect(screen.getByText('字卡学习 1/8')).toBeInTheDocument();
    expect(screen.getByText('得分: 0')).toBeInTheDocument();
  });

  it('switches to quiz mode when start quiz is clicked', async () => {
    render(<SimpleFlashcardGame onExit={mockOnExit} />);
    
    const startQuizButton = screen.getByText('🎯 开始测验');
    fireEvent.click(startQuizButton);
    
    await waitFor(() => {
      expect(screen.getByText('🎧 听音识字')).toBeInTheDocument();
    });
  });

  it('calls onExit when exit button is clicked and confirmed', async () => {
    // Mock window.confirm to return true
    const mockConfirm = vi.fn(() => true);
    Object.defineProperty(window, 'confirm', {
      value: mockConfirm,
      writable: true
    });

    render(<SimpleFlashcardGame onExit={mockOnExit} />);
    
    const exitButton = screen.getByText('退出');
    fireEvent.click(exitButton);
    
    // 等待异步操作
    await waitFor(() => {
      expect(mockConfirm).toHaveBeenCalledWith('确定要退出游戏吗？当前进度将会保存。');
    });
    
    expect(mockOnExit).toHaveBeenCalled();
  });
});

describe('SimplePictureWordGame', () => {
  const mockOnExit = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the game with initial word', () => {
    render(<SimplePictureWordGame onExit={mockOnExit} />);
    
    // 检查是否显示了第一个词语的emoji
    expect(screen.getByText('🍎')).toBeInTheDocument();
    expect(screen.getByText('这是什么？')).toBeInTheDocument();
  });

  it('displays game mode and progress info', () => {
    render(<SimplePictureWordGame onExit={mockOnExit} />);
    
    expect(screen.getByText('看图识词 1/6')).toBeInTheDocument();
    expect(screen.getByText('模式: 图片匹配')).toBeInTheDocument();
    expect(screen.getByText('得分: 0')).toBeInTheDocument();
  });

  it('shows exit button', () => {
    render(<SimplePictureWordGame onExit={mockOnExit} />);
    
    expect(screen.getByText('退出')).toBeInTheDocument();
  });

  it('displays word options in picture match mode', async () => {
    render(<SimplePictureWordGame onExit={mockOnExit} />);
    
    // 等待选项加载
    await waitFor(() => {
      // 应该显示3个选项按钮
      const buttons = screen.getAllByRole('button');
      const wordButtons = buttons.filter(button => 
        button.textContent && 
        !button.textContent.includes('退出') && 
        !button.textContent.includes('🔊')
      );
      expect(wordButtons.length).toBeGreaterThanOrEqual(3);
    });
  });

  it('calls onExit when exit button is clicked and confirmed', async () => {
    // Mock window.confirm to return true
    const mockConfirm = vi.fn(() => true);
    Object.defineProperty(window, 'confirm', {
      value: mockConfirm,
      writable: true
    });

    render(<SimplePictureWordGame onExit={mockOnExit} />);
    
    const exitButton = screen.getByText('退出');
    fireEvent.click(exitButton);
    
    // 等待异步操作
    await waitFor(() => {
      expect(mockConfirm).toHaveBeenCalledWith('确定要退出游戏吗？当前进度将会保存。');
    });
    
    expect(mockOnExit).toHaveBeenCalled();
  });
});

describe('Game Integration', () => {
  it('both games handle audio interactions', () => {
    const mockOnExit = vi.fn();
    
    // Test flashcard game audio button
    const { unmount: unmountFlashcard } = render(<SimpleFlashcardGame onExit={mockOnExit} />);
    const audioButton = screen.getByText('🔊 再听一遍');
    expect(audioButton).toBeInTheDocument();
    fireEvent.click(audioButton);
    
    unmountFlashcard();
    
    // Test picture word game audio button
    render(<SimplePictureWordGame onExit={mockOnExit} />);
    const audioButton2 = screen.getByText('🔊 听发音');
    expect(audioButton2).toBeInTheDocument();
    fireEvent.click(audioButton2);
  });

  it('games properly initialize and cleanup', () => {
    const mockOnExit = vi.fn();
    
    // Test mounting and unmounting
    const { unmount } = render(<SimpleFlashcardGame onExit={mockOnExit} />);
    expect(screen.getByText('人')).toBeInTheDocument();
    
    unmount();
    
    // Should not throw errors on unmount
    expect(() => unmount()).not.toThrow();
  });
});