// Ceyling: Clay Balloon Pop — Pure Deterministic Game Logic (Zero Three.js)
// MEB Grade 2 Prototype: Animals · Food · School · Colors

export const MAX_BALLOONS = 6;

export const GRADE2_WORDS = [
  { word: 'APPLE',  cat: 'Food',    tr: 'elma',          clue: 'A sweet red fruit!',             sentence: 'I see a red apple.' },
  { word: 'CAT',    cat: 'Animals', tr: 'kedi',          clue: 'A cute pet that says meow!',     sentence: 'Hello, sleepy cat!' },
  { word: 'BOOK',   cat: 'School',  tr: 'kitap',         clue: 'We read stories in it!',         sentence: 'I have a red book.' },
  { word: 'BLUE',   cat: 'Colors',  tr: 'mavi',          clue: 'The color of the sunny sky!',    sentence: 'The sky is blue.' },
  { word: 'DOG',    cat: 'Animals', tr: 'köpek',         clue: 'A friendly pet that barks!',     sentence: 'That is a happy dog.' },
  { word: 'DESK',   cat: 'School',  tr: 'sıra / masa',   clue: 'You sit at it in class!',        sentence: 'Sit down at the desk.' },
  { word: 'BREAD',  cat: 'Food',    tr: 'ekmek',         clue: 'Warm and fresh from the bakery!', sentence: 'Can I have warm bread, please?' },
  { word: 'DUCK',   cat: 'Animals', tr: 'ördek',         clue: 'It swims on the river!',         sentence: 'A white duck is on the water.' },
  { word: 'RED',    cat: 'Colors',  tr: 'kırmızı',       clue: 'The color of a shiny apple!',    sentence: 'This balloon is red.' },
  { word: 'BIRD',   cat: 'Animals', tr: 'kuş',           clue: 'It has wings and flies high!',   sentence: 'Look! A little bird!' },
  { word: 'MILK',   cat: 'Food',    tr: 'süt',           clue: 'A healthy white drink!',         sentence: 'I like warm milk.' },
  { word: 'PEN',    cat: 'School',  tr: 'kalem',         clue: 'You write and draw with it!',    sentence: 'This is my blue pen.' },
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

    // Visual event timestamps consumed by the 3D clay scene
    this.lastHappyAt = -10;
    this.lastSadAt = -10;
    this.popEvents = []; // [{ idx, at }]
    this.balloonStates = Array.from({ length: MAX_BALLOONS }, () => 'intact'); // 'intact' | 'popping' | 'popped'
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

    // Wrong letter → pop next balloon!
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
    // Transition 'popping' balloons to 'popped' after 0.28s anticipation tremor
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
