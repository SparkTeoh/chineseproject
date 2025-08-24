import type { Character } from '../types';

// 扩展汉字数据库 - 前25个汉字
export const extendedCharactersPart1: Character[] = [
  // 基础汉字 (1-8)
  {
    id: 'char_1',
    char: '人',
    pinyin: 'rén',
    meaning: '人类、人员',
    imageUrl: '/images/characters/person.jpg',
    audioUrl: '/audio/characters/ren.mp3',
    strokes: [],
    difficulty: 1,
    category: '基础'
  },
  {
    id: 'char_2',
    char: '口',
    pinyin: 'kǒu',
    meaning: '嘴巴、开口',
    imageUrl: '/images/characters/mouth.jpg',
    audioUrl: '/audio/characters/kou.mp3',
    strokes: [],
    difficulty: 1,
    category: '基础'
  },
  {
    id: 'char_3',
    char: '手',
    pinyin: 'shǒu',
    meaning: '手掌、手臂',
    imageUrl: '/images/characters/hand.jpg',
    audioUrl: '/audio/characters/shou.mp3',
    strokes: [],
    difficulty: 2,
    category: '身体'
  },
  {
    id: 'char_4',
    char: '大',
    pinyin: 'dà',
    meaning: '大的、巨大',
    imageUrl: '/images/characters/big.jpg',
    audioUrl: '/audio/characters/da.mp3',
    strokes: [],
    difficulty: 1,
    category: '形容词'
  },
  {
    id: 'char_5',
    char: '小',
    pinyin: 'xiǎo',
    meaning: '小的、微小',
    imageUrl: '/images/characters/small.jpg',
    audioUrl: '/audio/characters/xiao.mp3',
    strokes: [],
    difficulty: 1,
    category: '形容词'
  },
  {
    id: 'char_6',
    char: '水',
    pinyin: 'shuǐ',
    meaning: '水、液体',
    imageUrl: '/images/characters/water.jpg',
    audioUrl: '/audio/characters/shui.mp3',
    strokes: [],
    difficulty: 2,
    category: '自然'
  },
  {
    id: 'char_7',
    char: '火',
    pinyin: 'huǒ',
    meaning: '火焰、火',
    imageUrl: '/images/characters/fire.jpg',
    audioUrl: '/audio/characters/huo.mp3',
    strokes: [],
    difficulty: 2,
    category: '自然'
  },
  {
    id: 'char_8',
    char: '山',
    pinyin: 'shān',
    meaning: '山峰、高山',
    imageUrl: '/images/characters/mountain.jpg',
    audioUrl: '/audio/characters/shan.mp3',
    strokes: [],
    difficulty: 2,
    category: '自然'
  },

  // 数字 (9-18)
  {
    id: 'char_9',
    char: '一',
    pinyin: 'yī',
    meaning: '数字一',
    imageUrl: '/images/characters/one.jpg',
    audioUrl: '/audio/characters/yi.mp3',
    strokes: [],
    difficulty: 1,
    category: '数字'
  },
  {
    id: 'char_10',
    char: '二',
    pinyin: 'èr',
    meaning: '数字二',
    imageUrl: '/images/characters/two.jpg',
    audioUrl: '/audio/characters/er.mp3',
    strokes: [],
    difficulty: 1,
    category: '数字'
  },
  {
    id: 'char_11',
    char: '三',
    pinyin: 'sān',
    meaning: '数字三',
    imageUrl: '/images/characters/three.jpg',
    audioUrl: '/audio/characters/san.mp3',
    strokes: [],
    difficulty: 1,
    category: '数字'
  },
  {
    id: 'char_12',
    char: '四',
    pinyin: 'sì',
    meaning: '数字四',
    imageUrl: '/images/characters/four.jpg',
    audioUrl: '/audio/characters/si.mp3',
    strokes: [],
    difficulty: 2,
    category: '数字'
  },
  {
    id: 'char_13',
    char: '五',
    pinyin: 'wǔ',
    meaning: '数字五',
    imageUrl: '/images/characters/five.jpg',
    audioUrl: '/audio/characters/wu.mp3',
    strokes: [],
    difficulty: 2,
    category: '数字'
  },
  {
    id: 'char_14',
    char: '六',
    pinyin: 'liù',
    meaning: '数字六',
    imageUrl: '/images/characters/six.jpg',
    audioUrl: '/audio/characters/liu.mp3',
    strokes: [],
    difficulty: 2,
    category: '数字'
  },
  {
    id: 'char_15',
    char: '七',
    pinyin: 'qī',
    meaning: '数字七',
    imageUrl: '/images/characters/seven.jpg',
    audioUrl: '/audio/characters/qi.mp3',
    strokes: [],
    difficulty: 1,
    category: '数字'
  },
  {
    id: 'char_16',
    char: '八',
    pinyin: 'bā',
    meaning: '数字八',
    imageUrl: '/images/characters/eight.jpg',
    audioUrl: '/audio/characters/ba.mp3',
    strokes: [],
    difficulty: 1,
    category: '数字'
  },
  {
    id: 'char_17',
    char: '九',
    pinyin: 'jiǔ',
    meaning: '数字九',
    imageUrl: '/images/characters/nine.jpg',
    audioUrl: '/audio/characters/jiu.mp3',
    strokes: [],
    difficulty: 2,
    category: '数字'
  },
  {
    id: 'char_18',
    char: '十',
    pinyin: 'shí',
    meaning: '数字十',
    imageUrl: '/images/characters/ten.jpg',
    audioUrl: '/audio/characters/shi.mp3',
    strokes: [],
    difficulty: 1,
    category: '数字'
  },

  // 家庭词汇 (19-25)
  {
    id: 'char_19',
    char: '爸',
    pinyin: 'bà',
    meaning: '父亲',
    imageUrl: '/images/characters/father.jpg',
    audioUrl: '/audio/characters/ba_father.mp3',
    strokes: [],
    difficulty: 2,
    category: '家庭'
  },
  {
    id: 'char_20',
    char: '妈',
    pinyin: 'mā',
    meaning: '母亲',
    imageUrl: '/images/characters/mother.jpg',
    audioUrl: '/audio/characters/ma.mp3',
    strokes: [],
    difficulty: 2,
    category: '家庭'
  },
  {
    id: 'char_21',
    char: '我',
    pinyin: 'wǒ',
    meaning: '自己',
    imageUrl: '/images/characters/me.jpg',
    audioUrl: '/audio/characters/wo.mp3',
    strokes: [],
    difficulty: 2,
    category: '代词'
  },
  {
    id: 'char_22',
    char: '你',
    pinyin: 'nǐ',
    meaning: '对方',
    imageUrl: '/images/characters/you.jpg',
    audioUrl: '/audio/characters/ni.mp3',
    strokes: [],
    difficulty: 2,
    category: '代词'
  },
  {
    id: 'char_23',
    char: '他',
    pinyin: 'tā',
    meaning: '别人（男性）',
    imageUrl: '/images/characters/he.jpg',
    audioUrl: '/audio/characters/ta.mp3',
    strokes: [],
    difficulty: 2,
    category: '代词'
  },
  {
    id: 'char_24',
    char: '日',
    pinyin: 'rì',
    meaning: '太阳、日子',
    imageUrl: '/images/characters/sun.jpg',
    audioUrl: '/audio/characters/ri.mp3',
    strokes: [],
    difficulty: 2,
    category: '自然'
  },
  {
    id: 'char_25',
    char: '月',
    pinyin: 'yuè',
    meaning: '月亮、月份',
    imageUrl: '/images/characters/moon.jpg',
    audioUrl: '/audio/characters/yue.mp3',
    strokes: [],
    difficulty: 2,
    category: '自然'
  }
];