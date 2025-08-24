import { describe, it, expect } from 'vitest';
import { GameMechanics } from '../services/GameMechanics';
import { sampleCharacters, sampleWords } from '../data/sampleData';

describe('GameMechanics', () => {
  it('should calculate score correctly', () => {
    const score = GameMechanics.calculateAnswerScore(true, 1, 0, 3);
    expect(score).toBeGreaterThan(0);
  });

  it('should calculate level correctly', () => {
    const level1 = GameMechanics.calculateLevel(50);
    const level2 = GameMechanics.calculateLevel(250);
    
    expect(level1).toBe(1);
    expect(level2).toBe(3);
  });

  it('should calculate score to next level', () => {
    const progress = GameMechanics.getScoreToNextLevel(50);
    expect(progress.needed).toBeGreaterThan(0);
    expect(progress.total).toBeGreaterThan(0);
  });

  it('should return 0 score for incorrect answers', () => {
    const score = GameMechanics.calculateAnswerScore(false, 1, 0, 3);
    expect(score).toBe(0);
  });

  it('should give bonus for first try', () => {
    const score1 = GameMechanics.calculateAnswerScore(true, 1, 0, 3);
    const score2 = GameMechanics.calculateAnswerScore(true, 2, 0, 3);
    expect(score1).toBeGreaterThan(score2);
  });
});

describe('Sample Data', () => {
  it('should have characters data', () => {
    expect(sampleCharacters).toBeDefined();
    expect(sampleCharacters.length).toBeGreaterThan(0);
    
    const firstChar = sampleCharacters[0];
    expect(firstChar).toHaveProperty('char');
    expect(firstChar).toHaveProperty('pinyin');
    expect(firstChar).toHaveProperty('meaning');
  });

  it('should have words data', () => {
    expect(sampleWords).toBeDefined();
    expect(sampleWords.length).toBeGreaterThan(0);
    
    const firstWord = sampleWords[0];
    expect(firstWord).toHaveProperty('word');
    expect(firstWord).toHaveProperty('pinyin');
    expect(firstWord).toHaveProperty('meaning');
  });

  it('should have consistent character references in words', () => {
    const characterIds = sampleCharacters.map(c => c.id);
    
    sampleWords.forEach(word => {
      word.characters.forEach(charId => {
        expect(characterIds).toContain(charId);
      });
    });
  });
});