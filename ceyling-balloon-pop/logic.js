// Ceyling: Clay Balloon Pop — Pure Deterministic Game Logic (Zero Three.js)
// MEB Grade 2 Prototype with real handcrafted picture clues!

export const MAX_BALLOONS = 6;

export const GRADE2_WORDS = [
  { word: 'APPLE',  cat: 'Food',      tr: 'elma',         clue: 'A sweet red fruit!',              sentence: 'I see a red apple.',              img: '../assets/stickers/red_apple.png' },
  { word: 'CAT',    cat: 'Animals',   tr: 'kedi',         clue: 'A cute pet that says meow!',      sentence: 'Hello, sleepy cat!',              img: '../assets/stickers/sleepy_cat.png' },
  { word: 'BOOK',   cat: 'School',    tr: 'kitap',        clue: 'We read stories in it!',          sentence: 'I have a red book.',              img: '../assets/stickers/schoolyard/red_book.png' },
  { word: 'BALL',   cat: 'Toys',      tr: 'top',          clue: 'You kick and bounce it!',         sentence: 'The blue ball is here.',          img: '../assets/stickers/blue_ball.png' },
  { word: 'BUS',    cat: 'Transport', tr: 'otobüs',       clue: 'A big yellow vehicle for school!', sentence: 'Look! A yellow school bus!',      img: '../assets/stickers/schoolyard/school_bus.png' },
  { word: 'DUCK',   cat: 'Animals',   tr: 'ördek',        clue: 'A white bird on the water!',      sentence: 'A white duck is on the river.',   img: '../assets/stickers/white_duck.png' },
  { word: 'DESK',   cat: 'School',    tr: 'sıra / masa',  clue: 'You sit at it in class!',         sentence: 'Sit down at the wooden desk.',    img: '../assets/stickers/schoolyard/school_desk.png' },
  { word: 'BREAD',  cat: 'Food',      tr: 'ekmek',        clue: 'Warm and fresh from the bakery!', sentence: 'Can I have warm bread, please?',  img: '../assets/stickers/warm_bread.png' },
  { word: 'PENCIL', cat: 'School',    tr: 'kurşun kalem', clue: 'You write and draw with it!',     sentence: 'This is a yellow pencil!',        img: '../assets/stickers/schoolyard/yellow_pencil.png' },
  { word: 'TREE',   cat: 'Nature',    tr: 'ağaç',         clue: 'Tall and green in the garden!',   sentence: 'Apples grow on the tall tree.',   img: '../assets/stickers/tall_tree.png' },
  { word: 'BAG',    cat: 'School',    tr: 'çanta',        clue: 'You carry your books in it!',     sentence: 'That is my school bag.',          img: '../assets/stickers/schoolyard/school_bag.png' },
  { word: 'BOAT',   cat: 'Transport', tr: 'kayık',        clue: 'It floats on the blue river!',    sentence: 'There is a blue boat on the river.', img: '../assets/stickers/blue_boat.png' },
];

export class BalloonGame {
  constructor(words = GRADE2_WORDS) {
    this.words = words;
    this.wordIndex = 0;
    this.score = 0;
    this.streak = 0;
    this.t = 0;
    this.loadWord(0);
  }

  get current() {
    return this.words[this.wordIndex];
  }

  get balloonsLeft() {
    return Math.max(0, MAX_BALLOONS - this.wrongCount);
  }

  loadWord(index) {
    this.wordIndex = ((index % this.words.length) + this.words.length) % this.words.length;
    this.target = this.words[this.wordIndex].word.toUpperCase();
    this.guessed = new Set();
    this.wrongCount = 0;
    this.state = 'playing'; // 'playing' | 'won' | 'lost'
    this.stateAt = this.t;
    this.hintShown = false;

    this.lastHappyAt = -10;
    this.lastSadAt = -10;
    this.popEvents = [];
    this.balloonStates = Array.from({ length: MAX_BALLOONS }, () => 'intact');
  }

  nextWord() {
    this.loadWord(this.wordIndex + 1);
  }

  replayWord() {
    this.loadWord(this.wordIndex);
  }

  guess(rawLetter) {
    if (this.state !== 'playing') return { outcome: 'ignored' };
    const ch = String(rawLetter || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 1);
    if (!ch || this.guessed.has(ch)) return { outcome: 'duplicate', letter: ch };

    this.guessed.add(ch);
    if (this.target.includes(ch)) {
      this.lastHappyAt = this.t;
      const allFound = [...this.target].every((c) => this.guessed.has(c));
      if (allFound) {
        this.state = 'won';
        this.stateAt = this.t;
        this.score += 10 + this.balloonsLeft * 2;
        this.streak += 1;
        return { outcome: 'won', letter: ch };
      }
      return { outcome: 'hit', letter: ch };
    }

    const popIdx = this.wrongCount;
    this.wrongCount += 1;
    this.lastSadAt = this.t;
    if (popIdx < MAX_BALLOONS) {
      this.balloonStates[popIdx] = 'popping';
      this.popEvents.push({ idx: popIdx, at: this.t });
    }
    if (this.wrongCount >= MAX_BALLOONS) {
      this.state = 'lost';
      this.stateAt = this.t;
      this.streak = 0;
      return { outcome: 'lost', letter: ch, popIdx };
    }
    return { outcome: 'miss', letter: ch, popIdx };
  }

  step(t) {
    this.t = t;
    for (const ev of this.popEvents) {
      if (this.balloonStates[ev.idx] === 'popping' && t - ev.at >= 0.28) {
        this.balloonStates[ev.idx] = 'popped';
      }
    }
  }

  slots() {
    return [...this.target].map((ch) => ({
      ch,
      revealed: this.guessed.has(ch) || this.state === 'lost',
      missed: !this.guessed.has(ch) && this.state === 'lost',
    }));
  }
}
