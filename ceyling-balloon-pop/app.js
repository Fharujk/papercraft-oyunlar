// Ceyling: Clay Balloon Pop — Game UI Controller & Stage Bootstrap
import { mountStage } from './stage/stage.js';
import * as balloonScene from './scene.js';
import { MAX_BALLOONS } from './logic.js';
import { createBalloonSounds } from './sound.js';

const BEST_KEY = 'ceyling-balloon-best-v1';
const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
const BALLOON_HEX = ['#e4624c', '#f2c94c', '#5ca8e6', '#66b882', '#b27cc9', '#f0985c'];

const $ = (id) => document.getElementById(id);

async function boot() {
  const q = new URLSearchParams(location.search);
  const sound = createBalloonSounds();

  const el = {
    loading: $('loading-card'),
    loadingMsg: $('loading-msg'),
    catPill: $('cat-pill'),
    wordNum: $('word-num'),
    scoreVal: $('score-val'),
    bestVal: $('best-val'),
    balloonDots: $('balloon-dots'),
    wordPic: $('word-pic'),
    clueText: $('clue-text'),
    trHint: $('tr-hint'),
    btnHint: $('btn-hint'),
    btnSpeak: $('btn-speak'),
    btnSound: $('btn-sound'),
    slots: $('word-slots'),
    kb: $('keyboard'),
    resultOverlay: $('result-overlay'),
    resultBadge: $('result-badge'),
    resPic: $('res-pic'),
    resultTitle: $('result-title'),
    resultWord: $('result-word'),
    resultTr: $('result-tr'),
    resultSentence: $('result-sentence'),
    btnResSpeak: $('btn-res-speak'),
    btnResReplay: $('btn-res-replay'),
    btnResNext: $('btn-res-next'),
  };

  let best = 0;
  try { best = Number(localStorage.getItem(BEST_KEY) || 0); } catch { /* ignore */ }
  el.bestVal.textContent = String(best);

  const syncSoundBtn = () => {
    el.btnSound.textContent = sound.muted ? '🔇 Off' : '🔊 On';
    el.btnSound.setAttribute('aria-pressed', String(sound.muted));
    el.btnSound.classList.toggle('muted', sound.muted);
  };
  syncSoundBtn();
  el.btnSound.addEventListener('click', (e) => {
    sound.toggle();
    if (!sound.muted) sound.unlock();
    syncSoundBtn();
    e.currentTarget.blur();
  });

  // Mount 3D Claymation Stop-Motion Stage
  let stage;
  try {
    stage = await mountStage({
      scene: balloonScene,
      canvas: $('stage-canvas'),
      params: q,
      keys: false,
      pixelRatio: 2,
      maxPixels: 1.9e6,
    });
  } catch (err) {
    el.loadingMsg.textContent = /webgl/i.test(String(err?.message))
      ? 'Bu tarayıcıda WebGL kapalı görünüyor. Lütfen başka bir tarayıcı deneyin.'
      : '3B kil sahne yüklenemedi. Lütfen sayfayı yenileyin.';
    throw err;
  }

  const live = stage.live;
  const game = live.game;
  stage.play();
  el.loading.hidden = true;

  // Build A-Z Pressed-Clay Keyboard once
  const keyBtns = new Map();
  el.kb.innerHTML = '';
  for (const row of ROWS) {
    const r = document.createElement('div');
    r.className = 'kb-row';
    for (const ch of row) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'clay-key';
      b.textContent = ch;
      b.dataset.letter = ch;
      b.addEventListener('click', () => handleGuess(ch));
      r.appendChild(b);
      keyBtns.set(ch, b);
    }
    el.kb.appendChild(r);
  }

  function renderUI(justRevealed = '') {
    const cur = game.current;
    el.catPill.textContent = cur.cat;
    el.wordNum.textContent = `${game.wordIndex + 1}/${game.words.length}`;
    el.scoreVal.textContent = String(game.score);
    if (game.score > best) {
      best = game.score;
      el.bestVal.textContent = String(best);
      try { localStorage.setItem(BEST_KEY, String(best)); } catch { /* ignore */ }
    }

    // 6 miniature balloon life dots matching the 3D clay balloons!
    el.balloonDots.innerHTML = '';
    for (let i = 0; i < MAX_BALLOONS; i++) {
      const d = document.createElement('span');
      const gone = i < game.wrongCount;
      d.className = `b-dot${gone ? ' popped' : ''}`;
      d.style.setProperty('--bcol', BALLOON_HEX[i]);
      el.balloonDots.appendChild(d);
    }

    // Picture clue, English clue & optional Turkish hint
    if (el.wordPic && el.wordPic.getAttribute('src') !== cur.img) {
      el.wordPic.src = cur.img;
      el.wordPic.alt = `${cur.cat} picture clue`;
    }
    el.clueText.textContent = cur.clue;
    el.trHint.textContent = `Türkçe: ${cur.tr}`;
    el.trHint.hidden = !game.hintShown;
    el.btnHint.classList.toggle('active', game.hintShown);

    // Letter slots
    el.slots.innerHTML = '';
    for (const s of game.slots()) {
      const tile = document.createElement('div');
      tile.className = 'letter-tile';
      if (s.revealed) tile.classList.add('revealed');
      if (s.missed) tile.classList.add('missed');
      if (justRevealed && s.ch === justRevealed) tile.classList.add('pop-in');
      tile.textContent = s.revealed ? s.ch : '';
      el.slots.appendChild(tile);
    }

    // Keyboard states
    for (const [ch, btn] of keyBtns) {
      const used = game.guessed.has(ch);
      const isHit = used && game.target.includes(ch);
      const isMiss = used && !game.target.includes(ch);
      btn.disabled = used || game.state !== 'playing';
      btn.classList.toggle('hit', isHit);
      btn.classList.toggle('miss', isMiss);
    }
  }

  let resultTimer = null;
  let resultPoll = null;
  function showResult() {
    const cur = game.current;
    const won = game.state === 'won';
    el.resultBadge.textContent = won ? '★ HARİKA! ★' : '☁ YUMUŞAK İNİŞ';
    el.resultBadge.className = `res-badge ${won ? 'win' : 'soft'}`;
    if (el.resPic) {
      el.resPic.src = cur.img;
      el.resPic.alt = cur.word;
    }
    el.resultTitle.textContent = won ? 'You saved the balloons!' : 'Ceylan landed safely!';
    el.resultWord.textContent = cur.word;
    el.resultTr.textContent = cur.tr;
    el.resultSentence.textContent = `"${cur.sentence}"`;
    el.resultOverlay.classList.add('open');
  }

  function hideResult() {
    clearTimeout(resultTimer);
    clearInterval(resultPoll);
    el.resultOverlay.classList.remove('open');
  }

  function handleGuess(ch) {
    sound.unlock();
    const res = game.guess(ch);
    if (res.outcome === 'ignored' || res.outcome === 'duplicate') return;

    if (res.outcome === 'hit') {
      sound.hit();
      renderUI(res.letter);
    } else if (res.outcome === 'won') {
      sound.win();
      renderUI(res.letter);
      setTimeout(() => sound.speak(`${game.current.word.toLowerCase()}. ${game.current.sentence}`), 320);
      clearTimeout(resultTimer);
      clearInterval(resultPoll);
      resultTimer = setTimeout(showResult, 900);
    } else if (res.outcome === 'miss') {
      sound.pop();
      renderUI();
    } else if (res.outcome === 'lost') {
      sound.pop();
      sound.land();
      renderUI();
      clearTimeout(resultTimer);
      clearInterval(resultPoll);
      const startedAt = game.stateAt;
      let spokeWord = false;
      resultPoll = setInterval(() => {
        if (game.state !== 'lost') { clearInterval(resultPoll); return; }
        const elapsed = game.t - startedAt;
        if (!spokeWord && elapsed >= 1.35) {
          spokeWord = true;
          sound.speak(game.current.word.toLowerCase());
        }
        if (elapsed >= 1.95) {
          clearInterval(resultPoll);
          showResult();
        }
      }, 100);
    }
  }

  el.btnHint.addEventListener('click', (e) => {
    sound.unlock();
    game.hintShown = !game.hintShown;
    renderUI();
    e.currentTarget.blur();
  });

  el.btnSpeak.addEventListener('click', (e) => {
    sound.unlock();
    sound.speak(game.current.clue);
    e.currentTarget.blur();
  });

  el.btnResSpeak.addEventListener('click', () => {
    sound.unlock();
    sound.speak(`${game.current.word.toLowerCase()}. ${game.current.sentence}`);
  });

  el.btnResReplay.addEventListener('click', () => {
    sound.unlock();
    hideResult();
    game.replayWord();
    live.resetVisuals();
    renderUI();
  });

  el.btnResNext.addEventListener('click', () => {
    sound.unlock();
    hideResult();
    game.nextWord();
    live.resetVisuals();
    renderUI();
  });

  // Physical keyboard support (A-Z to guess, Enter for Next Word on modal)
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Enter' && game.state !== 'playing') {
      e.preventDefault();
      el.btnResNext.click();
      return;
    }
    if (/^Key[A-Z]$/.test(e.code) && !e.repeat) {
      e.preventDefault();
      handleGuess(e.code.slice(3));
    }
  });

  renderUI();

  // Expose debug handle for automated QA verification
  window.__ceylingBalloon = {
    game,
    stage,
    guess: handleGuess,
    nextWord: () => el.btnResNext.click(),
    replayWord: () => el.btnResReplay.click(),
  };
}

boot();
