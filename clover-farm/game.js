// Ceyling: Clover Pet Farm v3 — Interactive English Discovery & Story Engine
// MEB Grade 2 Units 8 & 10: Pets · Animals (12 farm stickers)
// Voiceover uses Web Speech fallback until ElevenLabs MP3s are added to audio-map.js.

import * as THREE from 'three';
import { FeltPianoPlayer } from 'papercraft/lib/paper-music.js';
import { AUDIO_BASE, AUDIO_MAP } from './audio-map.js';

const STK = (name) => name === 'milo_hero'
  ? '../assets/stickers/milo_hero.png'
  : `../assets/stickers/farm/${name}.png`;
const stkImg = (name, alt = '') => `<img class="stk-img" src="${STK(name)}" alt="${alt}">`;
const svgIcon = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;

export const WORDS = {
  cat:        { id: 'cat',        en: 'a cat',         tr: 'bir kedi',            pattern: 'Where is the cat? It is on the box!', img: 'cat',        cat: 'Pets' },
  dog:        { id: 'dog',        en: 'a dog',         tr: 'bir köpek',           pattern: 'The brown dog is happy!',             img: 'dog',        cat: 'Pets' },
  rabbit:     { id: 'rabbit',     en: 'a rabbit',      tr: 'bir tavşan',          pattern: 'I like rabbits!',                     img: 'rabbit',     cat: 'Pets' },
  bird:       { id: 'bird',       en: 'a bird',        tr: 'bir kuş',             pattern: 'Can a bird fly? Yes, it can!',        img: 'bird',       cat: 'Pets' },
  turtle:     { id: 'turtle',     en: 'a turtle',      tr: 'bir kaplumbağa',      pattern: 'The green turtle is slow.',           img: 'turtle',     cat: 'Pets' },
  cow:        { id: 'cow',        en: 'a cow',         tr: 'bir inek',            pattern: 'Look at the spotted cow!',            img: 'cow',        cat: 'Animals' },
  sheep:      { id: 'sheep',      en: 'a sheep',       tr: 'bir koyun',           pattern: 'The white sheep eats grass.',         img: 'sheep',      cat: 'Animals' },
  duck:       { id: 'duck',       en: 'a duck',        tr: 'bir ördek',           pattern: 'Can a duck swim? Yes, it can!',       img: 'duck',       cat: 'Animals' },
  rooster:    { id: 'rooster',    en: 'a rooster',     tr: 'bir horoz',           pattern: 'Listen to Kuki the Rooster!',         img: 'rooster',    cat: 'Animals' },
  red_barn:   { id: 'red_barn',   en: 'a red barn',    tr: 'kırmızı bir ahır',    pattern: 'Welcome to the red barn!',            img: 'red_barn',   cat: 'Farm' },
  haystack:   { id: 'haystack',   en: 'a haystack',    tr: 'bir saman balyası',   pattern: 'Soft yellow haystacks!',              img: 'haystack',   cat: 'Farm' },
  wooden_box: { id: 'wooden_box', en: 'a wooden box',  tr: 'ahşap bir sandık',    pattern: 'The cat is on the wooden box!',       img: 'wooden_box', cat: 'Farm' },
};

const WORD_LIST = Object.values(WORDS);

const LISTEN_ROUNDS = [
  { targetId: 'red_barn', speech: 'Cock-a-doodle-doo! Tap the red barn!',       html: 'Tap the <strong>red barn</strong>!',        tr: 'Kırmızı ahıra dokun!' },
  { targetId: 'cow',      speech: 'Cock-a-doodle-doo! Find the spotted cow!',   html: 'Find the <strong>spotted cow</strong>!',    tr: 'Benekli ineği bul!' },
  { targetId: 'sheep',    speech: 'Cock-a-doodle-doo! Tap the white sheep!',    html: 'Tap the <strong>white sheep</strong>!',     tr: 'Beyaz koyuna dokun!' },
];

const FARM_SCORE = {
  bpm: 80, gain: 0.34, seed: 89,
  bars: [
    { beats: 4, chord: [55, 59, 62, 67], bass: [[0, 43], [2, 50]], melody: [[0.5, 71], [1.5, 74], [2.5, 76], [3.5, 74]] },
    { beats: 4, chord: [48, 52, 55, 60], bass: [[0, 36], [2, 43]], melody: [[0.5, 67], [2.0, 72], [3.0, 67]] },
    { beats: 4, chord: [50, 54, 57, 62], bass: [[0, 38], [2, 45]], melody: [[0.5, 69], [1.5, 66], [2.5, 62], [3.5, 66]] },
    { beats: 4, chord: [55, 59, 62, 67], bass: [[0, 43], [2, 50]], melody: [[0.5, 67], [2.0, 71], [3.0, 67]] },
  ],
};

export function initFarmGame({
  H, interactables, clickMark, stageSpot, openFarm, unfoldCloverArch, isStageUnfolded, spawnConfetti,
}) {
  const STORAGE_KEY = 'ceyling_progress_v1';
  const WORLD_KEY = 'clover_farm';
  const params = new URLSearchParams(location.search);
  const demo = params.get('demo');

  const state = {
    discovered: new Set(),
    petsFound: new Set(),
    quests: { find_pets: 'new', where_cat: 'new', can_fly: 'new', listen_kuki: 'new' },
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
      if (saved.kukiDone) state.quests.listen_kuki = 'done';
    }
  } catch {}

  const music = new FeltPianoPlayer(FARM_SCORE);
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
      a.volume = 0.96; currentAudio = a; a.play().catch(() => {}); return;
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
    chipPets: document.getElementById('chip-pets'),
    chipWhere: document.getElementById('chip-where'),
    chipCan: document.getElementById('chip-can'),
    chipKuki: document.getElementById('chip-kuki'),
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
      const doneCount = ['find_pets', 'where_cat', 'can_fly'].filter((q) => state.quests[q] === 'done').length;
      store[WORLD_KEY] = {
        discoveredIds: [...state.discovered],
        discovered: state.discovered.size,
        wordTotal: WORD_LIST.length,
        stars: doneCount,
        kukiDone: state.quests.listen_kuki === 'done',
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {}
  }

  const allMainQuestsDone = () => state.quests.find_pets === 'done' && state.quests.where_cat === 'done' && state.quests.can_fly === 'done';

  function updateHUD() {
    el.wordCount.textContent = `${state.discovered.size}/${WORD_LIST.length}`;
    const setChip = (node, done, txt) => {
      if (!node) return;
      node.classList.toggle('done', done);
      const val = node.querySelector('.chip-val');
      if (val && txt !== undefined) val.textContent = txt;
    };
    setChip(el.chipPets, state.quests.find_pets === 'done', `${state.petsFound.size}/3`);
    setChip(el.chipWhere, state.quests.where_cat === 'done');
    setChip(el.chipCan, state.quests.can_fly === 'done');
    setChip(el.chipKuki, state.quests.listen_kuki === 'done', `${state.listen.round}/3`);
    el.stageGoBtn.hidden = !allMainQuestsDone() || state.finaleTriggered;
    if (allMainQuestsDone() && !state.finaleTriggered) {
      el.questHint.innerHTML = `${stkImg('clover_badge')}<span>All quests done! Tap the <strong>Clover Arch</strong>!</span>`;
    } else if (state.finaleTriggered) {
      el.questHint.innerHTML = `${stkImg('clover_badge')}<span>Clover Pet Farm complete! Keep exploring!</span>`;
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
      unfoldCloverArch();
      playChime([60, 64, 67, 72, 76, 79]);
      el.questHint.innerHTML = `${stkImg('clover_badge')}<span>Walk to the <strong>Clover Arch</strong> for your medal!</span>`;
      saveProgress();
      updateHUD();
    }
  }

  function findLostPet(item) {
    showWord(item.wordId, true);
    if (!state.petsFound.has(item.wordId)) {
      state.petsFound.add(item.wordId);
      spawnConfetti(item.x, item.z, 18);
      playChime([67, 72, 76]);
      if (state.petsFound.size >= 3) {
        state.quests.find_pets = 'done';
        playChime([72, 76, 79, 84]);
        openDialogue({
          avatar: 'farmer_ali', name: 'Farmer Ali',
          text: 'Thank you, Milo! You found the <strong>rabbit</strong>, the <strong>turtle</strong>, and the <strong>duck</strong>!',
          tr: 'Teşekkürler Milo! Tavşanı, kaplumbağayı ve ördeği buldun!',
          speech: 'Thank you Milo! You found the rabbit, the turtle, and the duck!',
          actions: [{ label: 'Yay!', primary: true, fn: () => { closeDialogue(); checkUnlockFinale(); } }],
        });
      }
      saveProgress();
      updateHUD();
    }
  }

  function talkMina() {
    if (state.quests.where_cat === 'done') {
      openDialogue({
        avatar: 'mina_friend', name: 'Mina',
        text: 'Yes! <strong>Where is the cat? It is on the box!</strong>',
        tr: 'Evet! Kedi nerede? Kutunun üzerinde!',
        speech: 'Where is the cat? It is on the box!',
      });
      return;
    }
    openDialogue({
      avatar: 'mina_friend', name: 'Mina',
      text: 'Look beside me! <strong>Where is the cat?</strong>',
      tr: 'Yanıma bak! Kedi nerede?',
      speech: 'Where is the cat?',
      choices: [
        { label: 'It is ON the box!', fn: () => {
          state.quests.where_cat = 'done';
          state.discovered.add('cat');
          state.discovered.add('wooden_box');
          spawnConfetti(-4.6, 1.4, 22);
          playChime([72, 76, 79, 84]);
          openDialogue({
            avatar: 'mina_friend', name: 'Mina',
            text: 'Well done! <strong>It is on the box!</strong>',
            tr: 'Aferin! Kutunun üzerinde!',
            speech: 'Well done! It is on the box!',
            actions: [{ label: 'Great!', primary: true, fn: () => { closeDialogue(); saveProgress(); updateHUD(); checkUnlockFinale(); } }],
          });
        } },
        { label: 'It is UNDER the tree!', fn: (b) => { b.style.opacity = '0.5'; speakEnglish('Look at the wooden box! Where is the cat?'); } },
      ],
      actions: [{ label: 'Close', fn: closeDialogue }],
    });
  }

  function talkBird() {
    if (state.quests.can_fly === 'done') {
      openDialogue({
        avatar: 'bird', name: 'Blue Bird',
        text: 'Tweet! <strong>Can a bird fly? Yes, it can!</strong>',
        tr: 'Cik! Kuş uçabilir mi? Evet, uçabilir!',
        speech: 'Can a bird fly? Yes, it can!',
      });
      return;
    }
    openDialogue({
      avatar: 'bird', name: 'Blue Bird',
      text: 'Tweet tweet! <strong>Can a bird fly?</strong>',
      tr: 'Cik cik! Bir kuş uçabilir mi?',
      speech: 'Can a bird fly?',
      choices: [
        { label: 'Yes, it can!', fn: () => {
          state.quests.can_fly = 'done';
          state.discovered.add('bird');
          spawnConfetti(7.2, -2.2, 22);
          playChime([72, 76, 79, 84]);
          openDialogue({
            avatar: 'bird', name: 'Blue Bird',
            text: 'Hooray! <strong>Yes, it can!</strong> I love flying!',
            tr: 'Yaşasın! Evet, uçabilir! Uçmayı çok seviyorum!',
            speech: 'Hooray! Yes, it can! I love flying!',
            actions: [{ label: 'Awesome!', primary: true, fn: () => { closeDialogue(); saveProgress(); updateHUD(); checkUnlockFinale(); } }],
          });
        } },
        { label: 'No, it cannot!', fn: (b) => { b.style.opacity = '0.5'; speakEnglish('Look at my wings! Can a bird fly?'); } },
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
    el.listenPrompt.innerHTML = state.listen.showWords ? r.html : 'Listen carefully and tap the right farm item!';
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
        state.quests.listen_kuki = 'done';
        state.discovered.add('rooster');
        saveProgress();
        updateHUD();
        openDialogue({
          avatar: 'rooster', name: 'Rooster Kuki',
          text: 'Cock-a-doodle-doo! You found all <strong>3</strong> farm friends!',
          tr: 'Ü-ürü-üü! 3 çiftlik dostunu da buldun!',
          speech: 'You found all three farm friends!',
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
    const kukiDone = state.quests.listen_kuki === 'done';
    el.finaleBadges.innerHTML =
      (kukiDone ? `<span class="cy-earn-badge">${stkImg('rooster')} Kuki Badge 3/3</span>` : '') +
      `<span class="cy-earn-badge" style="border-color:var(--cy-sage);color:var(--cy-sage)">${svgIcon('ico-book', 'ico ico-sm')} ${state.discovered.size}/${WORD_LIST.length} Kelime</span>`;
    el.finaleWords.innerHTML = [
      ['cat', '<strong>Where is the cat?</strong> — It is on the box!', 'Where is the cat? It is on the box!'],
      ['rabbit', '<strong>I like rabbits!</strong> — Tavşanları severim!', 'I like rabbits!'],
      ['bird', '<strong>Can a bird fly?</strong> — Yes, it can!', 'Can a bird fly? Yes, it can!'],
      ['duck', '<strong>Can a duck swim?</strong> — Yes, it can!', 'Can a duck swim? Yes, it can!'],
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
    if (item.id === 'npc_ali') {
      openDialogue({
        avatar: 'farmer_ali', name: 'Farmer Ali',
        text: 'Hello Milo! Can you find the <strong>rabbit</strong>, <strong>turtle</strong>, and <strong>duck</strong>?',
        tr: 'Merhaba Milo! Tavşanı, kaplumbağayı ve ördeği bulabilir misin?',
        speech: 'Hello Milo! Can you find the rabbit, the turtle, and the duck?',
      });
    } else if (item.id === 'npc_mina') talkMina();
    else if (item.id === 'pet_bird') talkBird();
    else if (item.id === 'npc_kuki') {
      state.discovered.add('rooster'); saveProgress(); updateHUD();
      openDialogue({
        avatar: 'rooster', name: 'Rooster Kuki',
        text: 'Cock-a-doodle-doo! Play <strong>Listen &amp; Find</strong> and tap 3 farm items!',
        tr: 'Ü-ürü-üü! Dinle ve Bul oyununu oyna ve 3 çiftlik öğesine dokun!',
        speech: 'Play Listen and Find!',
        actions: [{ label: 'Play!', primary: true, fn: startListenGame }, { label: 'Later', fn: closeDialogue }],
      });
    } else if (item.type === 'lost_pet') findLostPet(item);
    else showWord(item.wordId, true);
  }

  const pinEls = new Map();
  const pinDefs = [
    { id: 'npc_mina', label: 'Mina', img: 'mina_friend', quest: 'where_cat' },
    { id: 'pet_bird', label: 'Bird', img: 'bird',        quest: 'can_fly' },
    { id: 'npc_kuki', label: 'Kuki', img: 'rooster',     quest: 'listen_kuki' },
  ];
  for (const pd of pinDefs) {
    const btn = document.createElement('button');
    btn.className = 'world-pin parrot'; btn.type = 'button';
    btn.innerHTML = `<div class="world-pin-inner"><div class="pin-disc">${stkImg(pd.img, pd.label)}</div><span class="pin-tag">${pd.label}</span></div>`;
    btn.onclick = () => {
      if (isModalOpen()) return;
      const item = interactables.find((x) => x.id === pd.id);
      if (item) { pendingWalkTarget = item; H.walkTo(item.x, item.z + 2.4); }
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
      const sx = (projVec.x * 0.5 + 0.5) * w, sy = (-projVec.y * 0.5 + 0.5) * h;
      const show = projVec.z < 1 && sx > 24 && sx < w - 24 && sy > 24 && sy < h - 24;
      btn.style.left = `${sx}px`;
      btn.style.top = `${sy}px`;
      btn.classList.toggle('visible', show);
      btn.style.pointerEvents = show ? 'auto' : 'none';
      btn.classList.toggle('done', state.quests[def.quest] === 'done');
    }

    const pos = H.heroPos?.() || [0, 0];
    if (pendingWalkTarget && Math.hypot(pos[0] - pendingWalkTarget.x, pos[1] - pendingWalkTarget.z) < 4.5) {
      const t = pendingWalkTarget; pendingWalkTarget = null; interact(t);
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
    } else el.floatingPrompt.classList.remove('show');
  });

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
      clickMark.position.set(picked.x, 0.04, picked.z); clickMark.visible = true;
      if (state.listen.active) { handleListenTap(picked); return; }
      const hpos = H.heroPos?.() || [0, 0];
      if (Math.hypot(hpos[0] - picked.x, hpos[1] - picked.z) < 5.6) interact(picked);
      else { pendingWalkTarget = picked; H.walkTo(picked.x, picked.z + 1.8); }
    } else {
      pendingWalkTarget = null;
      clickMark.position.set(hitPt.x, 0.04, hitPt.z); clickMark.visible = true;
      H.walkTo(hitPt.x, hitPt.z);
    }
  });

  el.btnSplashPlay.onclick = () => {
    state.splashOpen = false;
    el.splashOverlay.classList.remove('open');
    openFarm(true, isStageUnfolded());
    playChime([60, 64, 67, 72]);
    speakEnglish('Welcome to Clover Pet Farm! Let us find our animal friends!');
  };
  if (!state.splashOpen) el.splashOverlay.classList.remove('open');

  el.chipKuki.onclick = () => { if (!isModalOpen()) { const it = interactables.find((x) => x.id === 'npc_kuki'); if (it) interact(it); } };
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
      t.classList.add('active'); state.albumCat = t.dataset.cat; renderAlbum();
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
    openFarm(state.bookOpen, isStageUnfolded());
    el.labelFold.textContent = state.bookOpen ? 'Fold' : 'Open';
  };
  el.finaleReplay.onclick = () => {
    el.finaleOverlay.classList.remove('open'); state.finaleModalOpen = false;
    state.quests = { find_pets: 'new', where_cat: 'new', can_fly: 'new', listen_kuki: 'new' };
    state.petsFound.clear(); state.finaleTriggered = false; updateHUD();
  };
  el.finaleExplore.onclick = () => { el.finaleOverlay.classList.remove('open'); state.finaleModalOpen = false; };

  updateHUD();
  window.__cyGame = { state, WORDS, showWord, openFinale, renderAlbum, startListenGame, talkMina, talkBird, interactables };
}
