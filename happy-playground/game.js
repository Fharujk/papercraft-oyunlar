// Ceyling: Happy Playground v3 — Interactive English Discovery & Story Engine
// MEB Grade 2 Units 6-7: At the Playground · Body Parts (12 die-cut PNG stickers)
// Voiceover uses Web Speech fallback until ElevenLabs MP3s are added to audio-map.js.

import * as THREE from 'three';
import { FeltPianoPlayer } from 'papercraft/lib/paper-music.js';
import { AUDIO_BASE, AUDIO_MAP } from './audio-map.js';

const STK = (name) => name === 'milo_hero'
  ? '../assets/stickers/milo_hero.png'
  : `../assets/stickers/playground/${name}.png`;
const stkImg = (name, alt = '') => `<img class="stk-img" src="${STK(name)}" alt="${alt}">`;
const svgIcon = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;

export const WORDS = {
  swing:        { id: 'swing',        en: 'a wooden swing',  tr: 'ahşap bir salıncak',     pattern: 'Let us swing!',                    img: 'swing',        cat: 'Playground' },
  slide:        { id: 'slide',        en: 'a yellow slide',  tr: 'sarı bir kaydırak',      pattern: 'Slide down the yellow slide!',     img: 'slide',        cat: 'Playground' },
  seesaw:       { id: 'seesaw',       en: 'a red seesaw',    tr: 'kırmızı bir tahterevalli', pattern: 'Up and down on the seesaw!',     img: 'seesaw',       cat: 'Playground' },
  jump_rope:    { id: 'jump_rope',    en: 'a jump rope',     tr: 'bir atlama ipi',         pattern: 'Do you jump? Yes, I do!',          img: 'jump_rope',    cat: 'Playground' },
  sandbox:      { id: 'sandbox',      en: 'a sandbox',       tr: 'bir kum havuzu',         pattern: 'Let us play in the sandbox!',      img: 'sandbox',      cat: 'Playground' },
  nose:         { id: 'nose',         en: 'a nose',          tr: 'bir burun',              pattern: 'Touch your nose!',                 img: 'nose',         cat: 'Body' },
  hands:        { id: 'hands',        en: 'two hands',       tr: 'iki el',                 pattern: 'Clap your hands!',                 img: 'hands',        cat: 'Body' },
  ears:         { id: 'ears',         en: 'two ears',        tr: 'iki kulak',              pattern: 'Touch your ears!',                 img: 'ears',         cat: 'Body' },
  feet:         { id: 'feet',         en: 'two feet',        tr: 'iki ayak',               pattern: 'Stamp your feet!',                 img: 'feet',         cat: 'Body' },
  blossom_tree: { id: 'blossom_tree', en: 'a blossom tree',  tr: 'çiçekli bir ağaç',       pattern: 'Pink flowers on the tree!',        img: 'blossom_tree', cat: 'Nature' },
  park_bench:   { id: 'park_bench',   en: 'a park bench',    tr: 'bir park bankı',         pattern: 'Sit down on the park bench.',      img: 'park_bench',   cat: 'Nature' },
  frog:         { id: 'frog',         en: 'a happy frog',    tr: 'mutlu bir kurbağa',      pattern: 'Listen to Hoppity the Frog!',      img: 'frog',         cat: 'Nature' },
};

const WORD_LIST = Object.values(WORDS);

const LISTEN_ROUNDS = [
  { targetId: 'slide',        speech: 'Ribbit! Can you tap the yellow slide?',     html: 'Can you tap the <strong>yellow slide</strong>?',   tr: 'Sarı kaydırağa dokunabilir misin?' },
  { targetId: 'blossom_tree', speech: 'Ribbit! Find the pink blossom tree!',       html: 'Find the <strong>pink blossom tree</strong>!',     tr: 'Pembe çiçekli ağacı bul!' },
  { targetId: 'swing',        speech: 'Ribbit! Tap the wooden swing!',             html: 'Tap the <strong>wooden swing</strong>!',           tr: 'Ahşap salıncağa dokun!' },
];

const PARK_SCORE = {
  bpm: 86, gain: 0.34, seed: 71,
  bars: [
    { beats: 4, chord: [53, 57, 60, 64], bass: [[0, 41], [2, 48]], melody: [[0.5, 69], [1.5, 72], [2.5, 74], [3.5, 72]] },
    { beats: 4, chord: [50, 53, 57, 60], bass: [[0, 38], [2, 45]], melody: [[0.5, 65], [1.5, 69], [2.5, 72]] },
    { beats: 4, chord: [55, 59, 62, 65], bass: [[0, 43], [2, 50]], melody: [[0.5, 71], [1.5, 67], [2.5, 65], [3.5, 62]] },
    { beats: 4, chord: [48, 52, 55, 60], bass: [[0, 36], [2, 43]], melody: [[0.5, 64], [2.0, 67], [3.0, 72]] },
  ],
};

export function initPlaygroundGame({
  H, interactables, clickMark, stageSpot, openPlayground, unfoldStarArch, isStageUnfolded, spawnConfetti,
}) {
  const STORAGE_KEY = 'ceyling_progress_v1';
  const WORLD_KEY = 'happy_playground';
  const params = new URLSearchParams(location.search);
  const demo = params.get('demo');

  const state = {
    discovered: new Set(),
    ridesTried: new Set(),
    quests: { try_rides: 'new', zeynep_play: 'new', body_coach: 'new', listen_frog: 'new' },
    listen: { active: false, round: 0, showWords: false, showTr: false },
    albumCat: 'All',
    splashOpen: !(demo || params.get('skipSplash') === '1'),
    finaleTriggered: false,
    voiceEnabled: true,
    musicEnabled: false,
    musicStarted: false,
    bookOpen: true,
    hintVisible: true,
    dialogueOpen: false,
    albumOpen: false,
    finaleModalOpen: false,
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')?.[WORLD_KEY];
    if (saved) {
      if (Array.isArray(saved.discoveredIds)) for (const id of saved.discoveredIds) if (WORDS[id]) state.discovered.add(id);
      if (saved.frogDone) state.quests.listen_frog = 'done';
    }
  } catch { /* ignore */ }

  const music = new FeltPianoPlayer(PARK_SCORE);
  let preferredVoice = null;
  function pickEnglishVoice() {
    if (!('speechSynthesis' in window)) return null;
    const vs = window.speechSynthesis.getVoices();
    return vs.find((v) => /en[-_]GB/i.test(v.lang) && /female|libby|sonia|serena|martha|google/i.test(v.name)) ||
      vs.find((v) => /en[-_]US/i.test(v.lang) && /samantha|aria|jenny|google/i.test(v.name)) ||
      vs.find((v) => /^en/i.test(v.lang)) || null;
  }
  if ('speechSynthesis' in window) {
    preferredVoice = pickEnglishVoice();
    window.speechSynthesis.onvoiceschanged = () => { preferredVoice = pickEnglishVoice(); };
  }
  let currentAudio = null;
  function normSpeech(t) { return String(t || '').replace(/<[^>]+>/g, '').replace(/[^\w\s.,!?'-]/g, '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function stopSpeech() {
    if (currentAudio) { try { currentAudio.pause(); } catch {} currentAudio = null; }
    if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch {} }
  }
  function speakEnglish(text) {
    if (!state.voiceEnabled) return;
    stopSpeech();
    const file = AUDIO_MAP[normSpeech(text)];
    if (file) {
      const a = new Audio(AUDIO_BASE + file);
      a.volume = 0.96;
      currentAudio = a;
      a.play().catch(() => {});
      return;
    }
    if ('speechSynthesis' in window) {
      try {
        const u = new SpeechSynthesisUtterance(text.replace(/<[^>]+>/g, '').replace(/[^\w\s.,!?'-]/g, ''));
        u.lang = preferredVoice?.lang || 'en-US';
        if (preferredVoice) u.voice = preferredVoice;
        u.rate = 0.86; u.pitch = 1.06; u.volume = 0.95;
        window.speechSynthesis.speak(u);
      } catch {}
    }
  }
  function playChime(notes = [72, 76, 79, 84]) {
    try { music.unlock(); if (!music.muted) music.chime(notes, { vel: 0.14, step: 0.075 }); } catch {}
  }

  const el = {
    splashOverlay: document.getElementById('splash-overlay'),
    btnSplashPlay: document.getElementById('btn-splash-play'),
    questHint: document.getElementById('quest-hint'),
    chipRides: document.getElementById('chip-rides'),
    chipZeynep: document.getElementById('chip-zeynep'),
    chipCoach: document.getElementById('chip-coach'),
    chipFrog: document.getElementById('chip-frog'),
    stageGoBtn: document.getElementById('stage-go-btn'),
    wordCount: document.getElementById('word-count'),
    btnAlbum: document.getElementById('btn-album'),
    btnVoice: document.getElementById('btn-voice'),
    icoVoiceUse: document.getElementById('ico-voice-use'),
    labelVoice: document.getElementById('label-voice'),
    btnMusic: document.getElementById('btn-music'),
    labelMusic: document.getElementById('label-music'),
    btnFold: document.getElementById('btn-fold'),
    labelFold: document.getElementById('label-fold'),
    startHint: document.getElementById('start-hint'),
    wordCard: document.getElementById('word-card'),
    wordEmoji: document.getElementById('word-emoji'),
    wordEn: document.getElementById('word-en'),
    wordPattern: document.getElementById('word-pattern'),
    wordTr: document.getElementById('word-tr'),
    wordTrBtn: document.getElementById('word-tr-btn'),
    wordSpeakBtn: document.getElementById('word-speak-btn'),
    wordCloseBtn: document.getElementById('word-close-btn'),
    dialogue: document.getElementById('dialogue-sheet'),
    dlgAvatar: document.getElementById('dlg-avatar'),
    dlgName: document.getElementById('dlg-name'),
    dlgText: document.getElementById('dlg-text'),
    dlgTr: document.getElementById('dlg-tr'),
    dlgTrBtn: document.getElementById('dlg-tr-btn'),
    dlgSpeakBtn: document.getElementById('dlg-speak-btn'),
    dlgChoices: document.getElementById('dlg-choices'),
    dlgActions: document.getElementById('dlg-actions'),
    albumOverlay: document.getElementById('album-overlay'),
    albumGrid: document.getElementById('album-grid'),
    albumClose: document.getElementById('album-close'),
    albumProgress: document.getElementById('album-progress'),
    albumFill: document.getElementById('album-fill'),
    albumBig: document.getElementById('album-big'),
    albumCatLabel: document.getElementById('album-cat-label'),
    albumTabs: document.getElementById('album-tabs'),
    finaleOverlay: document.getElementById('finale-overlay'),
    finaleWords: document.getElementById('finale-words'),
    finaleBadges: document.getElementById('finale-badges'),
    finaleReplay: document.getElementById('finale-replay'),
    finaleExplore: document.getElementById('finale-explore'),
    floatingPrompt: document.getElementById('floating-prompt'),
    pinsLayer: document.getElementById('quest-pins-layer'),
    listenBanner: document.getElementById('listen-banner'),
    listenRound: document.getElementById('listen-round'),
    listenPrompt: document.getElementById('listen-prompt'),
    listenTr: document.getElementById('listen-tr'),
    listenReplayBtn: document.getElementById('listen-replay-btn'),
    listenWordsBtn: document.getElementById('listen-words-btn'),
    listenTrBtn: document.getElementById('listen-tr-btn'),
    listenStopBtn: document.getElementById('listen-stop-btn'),
  };

  let currentWord = null, currentSpeech = '', currentTr = '', wordTimer = null;
  let pendingWalkTarget = null, nearTarget = null;
  const isModalOpen = () => state.splashOpen || state.albumOpen || state.finaleModalOpen || state.dialogueOpen;

  function saveProgress() {
    try {
      const store = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      const doneCount = ['try_rides', 'zeynep_play', 'body_coach'].filter((q) => state.quests[q] === 'done').length;
      store[WORLD_KEY] = {
        discoveredIds: [...state.discovered],
        discovered: state.discovered.size,
        wordTotal: WORD_LIST.length,
        stars: doneCount,
        frogDone: state.quests.listen_frog === 'done',
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {}
  }

  const allMainQuestsDone = () => state.quests.try_rides === 'done' && state.quests.zeynep_play === 'done' && state.quests.body_coach === 'done';

  function updateHUD() {
    el.wordCount.textContent = `${state.discovered.size}/${WORD_LIST.length}`;
    const setChip = (node, done, txt) => {
      if (!node) return;
      node.classList.toggle('done', done);
      const val = node.querySelector('.chip-val');
      if (val && txt !== undefined) val.textContent = txt;
    };
    setChip(el.chipRides, state.quests.try_rides === 'done', `${state.ridesTried.size}/3`);
    setChip(el.chipZeynep, state.quests.zeynep_play === 'done');
    setChip(el.chipCoach, state.quests.body_coach === 'done');
    setChip(el.chipFrog, state.quests.listen_frog === 'done', `${state.listen.round}/3`);
    el.stageGoBtn.hidden = !allMainQuestsDone() || state.finaleTriggered;
    if (allMainQuestsDone() && !state.finaleTriggered) {
      el.questHint.innerHTML = `${stkImg('star_badge')}<span>All quests done! Tap the <strong>Star Arch</strong>!</span>`;
    } else if (state.finaleTriggered) {
      el.questHint.innerHTML = `${stkImg('star_badge')}<span>Happy Playground complete! Keep exploring!</span>`;
    }
  }

  function showWord(wordId, speakNow = true) {
    const w = WORDS[wordId];
    if (!w) return;
    currentWord = w;
    if (!state.discovered.has(wordId)) {
      state.discovered.add(wordId);
      saveProgress();
      updateHUD();
    }
    el.wordEmoji.innerHTML = stkImg(w.img, w.en);
    el.wordEn.textContent = w.en;
    el.wordPattern.textContent = w.pattern;
    el.wordTr.textContent = w.tr;
    el.wordTr.hidden = true;
    el.wordCard.classList.add('open');
    if (speakNow) speakEnglish(`${w.en}. ${w.pattern}`);
    clearTimeout(wordTimer);
    wordTimer = setTimeout(() => el.wordCard.classList.remove('open'), 6200);
  }

  function closeDialogue() {
    state.dialogueOpen = false;
    el.dialogue.classList.remove('open');
    el.dlgChoices.innerHTML = '';
    el.dlgActions.innerHTML = '';
  }

  function openDialogue({ avatar, name, text, tr, choices = [], actions = [{ label: 'Great!', primary: true, fn: closeDialogue }], speech }) {
    el.wordCard.classList.remove('open');
    state.dialogueOpen = true;
    el.dlgAvatar.innerHTML = stkImg(avatar, name);
    el.dlgName.textContent = name;
    el.dlgText.innerHTML = text;
    el.dlgTr.textContent = tr || '';
    el.dlgTr.hidden = true;
    currentTr = tr || '';
    currentSpeech = speech || text;
    el.dlgChoices.innerHTML = '';
    for (const ch of choices) {
      const b = document.createElement('button');
      b.className = 'cy-btn sm dlg-choice';
      b.innerHTML = ch.label;
      b.onclick = () => { playChime([68, 72]); ch.fn(b); };
      el.dlgChoices.appendChild(b);
    }
    el.dlgActions.innerHTML = '';
    for (const a of actions) {
      const b = document.createElement('button');
      b.className = `cy-btn sm${a.primary ? ' primary' : ''}`;
      b.textContent = a.label;
      b.onclick = a.fn;
      el.dlgActions.appendChild(b);
    }
    el.dialogue.classList.add('open');
    speakEnglish(currentSpeech);
  }

  function checkUnlockFinale() {
    if (allMainQuestsDone() && !isStageUnfolded()) {
      unfoldStarArch();
      playChime([60, 64, 67, 72, 76, 79]);
      el.questHint.innerHTML = `${stkImg('star_badge')}<span>Walk to the <strong>Star Arch</strong> for your medal!</span>`;
      saveProgress();
      updateHUD();
    }
  }

  function tryRide(item) {
    showWord(item.wordId, true);
    if (!state.ridesTried.has(item.wordId)) {
      state.ridesTried.add(item.wordId);
      spawnConfetti(item.x, item.z, 18);
      playChime([67, 72, 76]);
      if (state.ridesTried.size >= 3) {
        state.quests.try_rides = 'done';
        playChime([72, 76, 79, 84]);
        openDialogue({
          avatar: 'star_badge', name: 'Playground Star!',
          text: 'Hooray! You tried the <strong>swing</strong>, the <strong>slide</strong>, and the <strong>seesaw</strong>!',
          tr: 'Yaşasın! Salıncağı, kaydırağı ve tahterevalliyi denedin!',
          speech: 'Hooray! You tried the swing, the slide, and the seesaw!',
          actions: [{ label: 'Awesome!', primary: true, fn: () => { closeDialogue(); checkUnlockFinale(); } }],
        });
      }
      saveProgress();
      updateHUD();
    }
  }

  function talkZeynep() {
    if (state.quests.zeynep_play === 'done') {
      openDialogue({
        avatar: 'zeynep_friend', name: 'Zeynep',
        text: 'That was so fun! <strong>Let us swing</strong> again soon!',
        tr: 'Çok eğlenceliydi! Yakında tekrar sallanalım!',
        speech: 'That was so fun! Let us swing again soon!',
      });
      return;
    }
    openDialogue({
      avatar: 'zeynep_friend', name: 'Zeynep',
      text: 'Hi Milo! <strong>Do you jump?</strong>',
      tr: 'Merhaba Milo! Zıplar mısın?',
      speech: 'Hi Milo! Do you jump?',
      choices: [
        { label: 'Yes, I do! Let us swing!', fn: () => {
          state.quests.zeynep_play = 'done';
          state.discovered.add('swing');
          spawnConfetti(-5.8, 3.6, 22);
          playChime([72, 76, 79, 84]);
          openDialogue({
            avatar: 'zeynep_friend', name: 'Zeynep',
            text: 'Yay! <strong>Yes, I do! Let us swing!</strong>',
            tr: 'Harika! Evet, zıplarım! Hadi sallanalım!',
            speech: 'Yay! Yes, I do! Let us swing!',
            actions: [{ label: 'Thank you!', primary: true, fn: () => { closeDialogue(); saveProgress(); updateHUD(); checkUnlockFinale(); } }],
          });
        } },
        { label: 'No, I sleep!', fn: (b) => { b.style.opacity = '0.5'; speakEnglish('Try again! We are at the playground!'); } },
      ],
      actions: [{ label: 'Close', fn: closeDialogue }],
    });
  }

  function talkCoachEce() {
    if (state.quests.body_coach === 'done') {
      openDialogue({
        avatar: 'coach_ece', name: 'Coach Ece',
        text: 'Great job, Milo! <strong>Touch your nose</strong> and <strong>clap your hands!</strong>',
        tr: 'Aferin Milo! Burnuna dokun ve ellerini çırp!',
        speech: 'Great job, Milo! Touch your nose and clap your hands!',
      });
      return;
    }
    openDialogue({
      avatar: 'coach_ece', name: 'Coach Ece',
      text: 'Ready for a game? <strong>Touch your nose!</strong> Where is your nose?',
      tr: 'Oyuna hazır mısın? Burnuna dokun! Burnun nerede?',
      speech: 'Ready for a game? Touch your nose!',
      choices: [
        { label: `${stkImg('nose')} Nose!`, fn: () => {
          state.discovered.add('nose');
          openDialogue({
            avatar: 'coach_ece', name: 'Coach Ece',
            text: 'Super! Now: <strong>Clap your hands!</strong>',
            tr: 'Süper! Şimdi: Ellerini çırp!',
            speech: 'Super! Now: Clap your hands!',
            choices: [
              { label: `${stkImg('hands')} Hands!`, fn: () => {
                state.quests.body_coach = 'done';
                state.discovered.add('hands');
                spawnConfetti(1.8, -6.2, 24);
                playChime([72, 76, 79, 84]);
                openDialogue({
                  avatar: 'coach_ece', name: 'Coach Ece',
                  text: 'Bravo! <strong>Touch your nose, clap your hands!</strong>',
                  tr: 'Harika! Burnuna dokun, ellerini çırp!',
                  speech: 'Bravo! Touch your nose and clap your hands!',
                  actions: [{ label: 'Yay!', primary: true, fn: () => { closeDialogue(); saveProgress(); updateHUD(); checkUnlockFinale(); } }],
                });
              } },
              { label: `${stkImg('feet')} Feet!`, fn: (b) => { b.style.opacity = '0.5'; speakEnglish('Try again! Clap your hands!'); } },
            ],
            actions: [{ label: 'Close', fn: closeDialogue }],
          });
        } },
        { label: `${stkImg('ears')} Ears!`, fn: (b) => { b.style.opacity = '0.5'; speakEnglish('Try again! Touch your nose!'); } },
      ],
      actions: [{ label: 'Close', fn: closeDialogue }],
    });
  }

  function startListenGame() {
    closeDialogue();
    state.listen.active = true;
    state.listen.round = 0;
    state.listen.showWords = false;
    state.listen.showTr = false;
    el.listenBanner.classList.add('open');
    renderListenRound();
  }

  function stopListenGame() {
    state.listen.active = false;
    el.listenBanner.classList.remove('open');
  }

  function renderListenRound() {
    const r = LISTEN_ROUNDS[state.listen.round];
    if (!r) return;
    el.listenRound.textContent = `${state.listen.round + 1} / 3`;
    el.listenPrompt.innerHTML = state.listen.showWords ? r.html : 'Listen carefully and tap the right park item!';
    el.listenTr.textContent = r.tr;
    el.listenTr.hidden = !state.listen.showTr;
    speakEnglish(r.speech);
  }

  function handleListenTap(item) {
    const r = LISTEN_ROUNDS[state.listen.round];
    if (!r) return false;
    if (item.wordId === r.targetId) {
      showWord(item.wordId, false);
      spawnConfetti(item.x, item.z, 20);
      playChime([72, 76, 79, 84]);
      state.listen.round += 1;
      updateHUD();
      if (state.listen.round >= LISTEN_ROUNDS.length) {
        stopListenGame();
        state.quests.listen_frog = 'done';
        state.discovered.add('frog');
        saveProgress();
        updateHUD();
        openDialogue({
          avatar: 'frog', name: 'Hoppity Frog',
          text: 'Ribbit! Amazing ears! You found all <strong>3</strong> playground items!',
          tr: 'Vırak! Harika kulaklar! 3 park eşyasını da buldun!',
          speech: 'Ribbit! Amazing ears! You found all three playground items!',
        });
      } else {
        setTimeout(() => { if (state.listen.active) renderListenRound(); }, 1100);
      }
      return true;
    }
    speakEnglish('Oops! Listen again and try another one!');
    return true;
  }

  function openFinale() {
    state.finaleTriggered = true;
    state.finaleModalOpen = true;
    el.wordCard.classList.remove('open');
    closeDialogue();
    spawnConfetti(stageSpot[0], stageSpot[1], 40);
    playChime([60, 64, 67, 72, 76, 79, 84]);
    const frogDone = state.quests.listen_frog === 'done';
    el.finaleBadges.innerHTML =
      (frogDone ? `<span class="cy-earn-badge">${stkImg('frog')} Hoppity Badge 3/3</span>` : '') +
      `<span class="cy-earn-badge" style="border-color:var(--cy-sage);color:var(--cy-sage)">${svgIcon('ico-book', 'ico ico-sm')} ${state.discovered.size}/${WORD_LIST.length} Kelime</span>`;
    el.finaleWords.innerHTML = [
      ['swing', '<strong>Let us swing!</strong> — Hadi sallanalım!', 'Let us swing!'],
      ['jump_rope', '<strong>Do you jump?</strong> — Yes, I do!', 'Do you jump? Yes, I do!'],
      ['nose', '<strong>Touch your nose!</strong> — Burnuna dokun!', 'Touch your nose!'],
      ['hands', '<strong>Clap your hands!</strong> — Ellerini çırp!', 'Clap your hands!'],
    ].map(([img, html, sayText]) =>
      `<li><button type="button" class="cy-pattern-btn" data-say="${sayText}">${stkImg(img)}<span style="flex:1">${html}</span>${svgIcon('ico-speaker', 'ico ico-sm')}</button></li>`
    ).join('');
    el.finaleWords.querySelectorAll('[data-say]').forEach((b) => { b.onclick = () => speakEnglish(b.dataset.say); });
    el.finaleOverlay.classList.add('open');
    saveProgress();
    updateHUD();
  }

  function renderAlbum() {
    const cats = state.albumCat === 'All' ? WORD_LIST : WORD_LIST.filter((w) => w.cat === state.albumCat);
    el.albumProgress.textContent = `${state.discovered.size} / ${WORD_LIST.length}`;
    el.albumFill.style.width = `${Math.round((state.discovered.size / WORD_LIST.length) * 100)}%`;
    el.albumBig.textContent = String(state.discovered.size);
    el.albumCatLabel.textContent = state.albumCat === 'All' ? 'All Stickers' : `${state.albumCat} Stickers`;
    el.albumGrid.innerHTML = cats.map((w) => {
      const found = state.discovered.has(w.id);
      return `<button type="button" class="cy-sticker ${found ? '' : 'blind'}" ${found ? `data-w="${w.id}"` : 'disabled'}>
        <div class="cy-st-ico">${stkImg(w.img, found ? w.en : '')}</div>
        <div class="cy-st-en">${found ? w.en : '? ? ?'}</div>
        <div class="cy-st-tr">${found ? w.tr : w.cat}</div>
      </button>`;
    }).join('');
    el.albumGrid.querySelectorAll('.cy-sticker[data-w]').forEach((b) => {
      b.onclick = () => {
        const w = WORDS[b.dataset.w];
        if (w) speakEnglish(`${w.en}. ${w.pattern}`);
      };
    });
  }

  function interact(item) {
    if (!item || isModalOpen()) return;
    if (state.listen.active) { handleListenTap(item); return; }
    if (item.id === 'npc_zeynep') talkZeynep();
    else if (item.id === 'npc_coach') talkCoachEce();
    else if (item.id === 'npc_frog') {
      state.discovered.add('frog'); saveProgress(); updateHUD();
      openDialogue({
        avatar: 'frog', name: 'Hoppity Frog',
        text: 'Ribbit! Ready for <strong>Listen &amp; Find</strong>? Listen and tap 3 park items!',
        tr: 'Vırak! Dinle ve Bul oyununa hazır mısın? Dinle ve 3 park eşyasına dokun!',
        speech: 'Ribbit! Ready for Listen and Find?',
        actions: [
          { label: 'Play!', primary: true, fn: startListenGame },
          { label: 'Later', fn: closeDialogue },
        ],
      });
    } else if (item.type === 'ride') tryRide(item);
    else showWord(item.wordId, true);
  }

  // ---- Floating Quest Pins ----
  const pinEls = new Map();
  const pinDefs = [
    { id: 'npc_zeynep', label: 'Zeynep',    img: 'zeynep_friend', quest: 'zeynep_play' },
    { id: 'npc_coach',  label: 'Coach Ece', img: 'coach_ece',     quest: 'body_coach' },
    { id: 'npc_frog',   label: 'Hoppity',   img: 'frog',          quest: 'listen_frog' },
  ];
  for (const pd of pinDefs) {
    const btn = document.createElement('button');
    btn.className = 'world-pin parrot';
    btn.type = 'button';
    btn.innerHTML = `<div class="world-pin-inner"><div class="pin-disc">${stkImg(pd.img, pd.label)}</div><span class="pin-tag">${pd.label}</span></div>`;
    btn.onclick = () => {
      if (isModalOpen()) return;
      const item = interactables.find((x) => x.id === pd.id);
      if (item) {
        pendingWalkTarget = item;
        H.walkTo(item.x, item.z + 2.4);
      }
    };
    el.pinsLayer.appendChild(btn);
    pinEls.set(pd.id, { btn, def: pd });
  }

  const projVec = new THREE.Vector3();
  H.onStep(() => {
    const w = window.innerWidth, h = window.innerHeight;
    for (const [id, { btn, def }] of pinEls.entries()) {
      const item = interactables.find((x) => x.id === id);
      if (!item || isModalOpen()) { btn.classList.remove('visible'); btn.style.pointerEvents = 'none'; continue; }
      projVec.set(item.x, 3.6, item.z).project(H.camera);
      const sx = (projVec.x * 0.5 + 0.5) * w;
      const sy = (-projVec.y * 0.5 + 0.5) * h;
      const show = projVec.z < 1 && sx > 24 && sx < w - 24 && sy > 24 && sy < h - 24;
      btn.style.left = `${sx}px`;
      btn.style.top = `${sy}px`;
      btn.classList.toggle('visible', show);
      btn.style.pointerEvents = show ? 'auto' : 'none';
      btn.classList.toggle('done', state.quests[def.quest] === 'done');
    }

    const pos = H.heroPos?.() || [0, 0];
    if (pendingWalkTarget && Math.hypot(pos[0] - pendingWalkTarget.x, pos[1] - pendingWalkTarget.z) < 4.5) {
      const t = pendingWalkTarget;
      pendingWalkTarget = null;
      interact(t);
    }

    let closest = null, bestD = 5.4;
    for (const item of interactables) {
      const d = Math.hypot(pos[0] - item.x, pos[1] - item.z);
      if (d < bestD) { bestD = d; closest = item; }
    }
    nearTarget = closest;
    if (closest && !isModalOpen()) {
      projVec.set(closest.x, 2.2, closest.z).project(H.camera);
      el.floatingPrompt.style.left = `${(projVec.x * 0.5 + 0.5) * w}px`;
      el.floatingPrompt.style.top = `${(-projVec.y * 0.5 + 0.5) * h}px`;
      el.floatingPrompt.textContent = `Tap: ${closest.label}`;
      el.floatingPrompt.classList.add('show');
    } else {
      el.floatingPrompt.classList.remove('show');
    }
  });

  // ---- Raycast Tap / Click to Walk & Discover ----
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hitPt = new THREE.Vector3();
  H.renderer.domElement.addEventListener('pointerdown', (e) => {
    if (isModalOpen()) return;
    if (state.hintVisible) { state.hintVisible = false; el.startHint.style.opacity = '0'; }
    const rect = H.renderer.domElement.getBoundingClientRect();
    ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    ray.setFromCamera(ndc, H.camera);
    if (!ray.ray.intersectPlane(groundPlane, hitPt)) return;

    if (allMainQuestsDone() && !state.finaleTriggered && Math.hypot(hitPt.x - stageSpot[0], hitPt.z - stageSpot[1]) < 4.8) {
      openFinale(); return;
    }

    let picked = null, best = Infinity;
    for (const item of interactables) {
      const d = Math.hypot(hitPt.x - item.x, hitPt.z - item.z);
      if (d < (item.radius || 5.2) * 0.65 && d < best) { best = d; picked = item; }
    }
    if (picked) {
      clickMark.position.set(picked.x, 0.04, picked.z);
      clickMark.visible = true;
      if (state.listen.active) { handleListenTap(picked); return; }
      const hpos = H.heroPos?.() || [0, 0];
      if (Math.hypot(hpos[0] - picked.x, hpos[1] - picked.z) < 5.6) interact(picked);
      else { pendingWalkTarget = picked; H.walkTo(picked.x, picked.z + 1.8); }
    } else {
      pendingWalkTarget = null;
      clickMark.position.set(hitPt.x, 0.04, hitPt.z);
      clickMark.visible = true;
      H.walkTo(hitPt.x, hitPt.z);
    }
  });

  // ---- Wire UI Controls ----
  el.btnSplashPlay.onclick = () => {
    state.splashOpen = false;
    el.splashOverlay.classList.remove('open');
    openPlayground(true, isStageUnfolded());
    playChime([60, 64, 67, 72]);
    speakEnglish('Welcome to Happy Playground! Let us swing and jump!');
  };
  if (!state.splashOpen) el.splashOverlay.classList.remove('open');

  el.chipFrog.onclick = () => {
    if (isModalOpen()) return;
    const item = interactables.find((x) => x.id === 'npc_frog');
    if (item) interact(item);
  };
  el.floatingPrompt.onclick = () => { if (!isModalOpen() && nearTarget) interact(nearTarget); };
  el.stageGoBtn.onclick = openFinale;
  el.wordSpeakBtn.onclick = () => { if (currentWord) speakEnglish(`${currentWord.en}. ${currentWord.pattern}`); };
  el.wordTrBtn.onclick = () => { el.wordTr.hidden = !el.wordTr.hidden; };
  el.wordCloseBtn.onclick = () => el.wordCard.classList.remove('open');
  el.dlgSpeakBtn.onclick = () => speakEnglish(currentSpeech);
  el.dlgTrBtn.onclick = () => { el.dlgTr.hidden = !el.dlgTr.hidden; };
  el.listenReplayBtn.onclick = () => { const r = LISTEN_ROUNDS[state.listen.round]; if (r) speakEnglish(r.speech); };
  el.listenWordsBtn.onclick = () => { state.listen.showWords = !state.listen.showWords; renderListenRound(); };
  el.listenTrBtn.onclick = () => { state.listen.showTr = !state.listen.showTr; renderListenRound(); };
  el.listenStopBtn.onclick = stopListenGame;

  el.btnAlbum.onclick = () => { state.albumOpen = true; el.wordCard.classList.remove('open'); closeDialogue(); renderAlbum(); el.albumOverlay.classList.add('open'); };
  el.albumClose.onclick = () => { state.albumOpen = false; el.albumOverlay.classList.remove('open'); };
  el.albumTabs.querySelectorAll('.cy-idx-tab').forEach((t) => {
    t.onclick = () => {
      el.albumTabs.querySelectorAll('.cy-idx-tab').forEach((x) => x.classList.remove('active'));
      t.classList.add('active');
      state.albumCat = t.dataset.cat;
      renderAlbum();
    };
  });

  el.btnVoice.onclick = () => {
    state.voiceEnabled = !state.voiceEnabled;
    if (!state.voiceEnabled) stopSpeech();
    el.icoVoiceUse.setAttribute('href', state.voiceEnabled ? '#ico-speaker' : '#ico-speaker-off');
    el.labelVoice.textContent = state.voiceEnabled ? 'Voice' : 'Muted';
  };
  el.btnMusic.onclick = () => {
    state.musicEnabled = !state.musicEnabled;
    try {
      music.unlock();
      if (state.musicEnabled && !state.musicStarted) { music.start(); state.musicStarted = true; }
      music.setMuted(!state.musicEnabled);
    } catch {}
    el.labelMusic.textContent = state.musicEnabled ? 'Playing' : 'Music';
  };
  el.btnFold.onclick = () => {
    state.bookOpen = !state.bookOpen;
    openPlayground(state.bookOpen, isStageUnfolded());
    el.labelFold.textContent = state.bookOpen ? 'Fold' : 'Open';
  };
  el.finaleReplay.onclick = () => {
    el.finaleOverlay.classList.remove('open');
    state.finaleModalOpen = false;
    state.quests = { try_rides: 'new', zeynep_play: 'new', body_coach: 'new', listen_frog: 'new' };
    state.ridesTried.clear();
    state.finaleTriggered = false;
    updateHUD();
  };
  el.finaleExplore.onclick = () => { el.finaleOverlay.classList.remove('open'); state.finaleModalOpen = false; };

  updateHUD();
  window.__cyGame = { state, WORDS, showWord, openFinale, renderAlbum, startListenGame, talkCoachEce, talkZeynep, interactables };
}
