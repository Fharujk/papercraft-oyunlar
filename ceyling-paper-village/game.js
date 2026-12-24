// Ceyling: Milo's Paper Village v3 — Interactive English Discovery & Story Engine
// UI Template v3 (Splash Curtain, Pocket HUD, Tabbed Scrapbook Binder, Two-Page Finale)
// + Real handcrafted die-cut papercraft PNG stickers + smart bridge auto-routing + Lulu Listen & Find.

import * as THREE from 'three';
import { FeltPianoPlayer } from 'papercraft/lib/paper-music.js';
import { AUDIO_BASE, AUDIO_MAP } from './audio-map.js';

const STK = (name) => `../assets/stickers/${name}.png`;
const stkImg = (name, alt = '') => `<img class="stk-img" src="${STK(name)}" alt="${alt}">`;
const svgIcon = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;

// ---- 1. English Discovery Dictionary (15 Words & Real Papercraft Stickers) ----
export const WORDS = {
  red_apple:     { id: 'red_apple',     en: 'a red apple',     tr: 'kırmızı bir elma',    pattern: 'I see a red apple!',                      img: 'red_apple',     cat: 'Food' },
  warm_bread:    { id: 'warm_bread',    en: 'a warm bread',    tr: 'sıcak bir ekmek',     pattern: 'Can I have a warm bread, please?',        img: 'warm_bread',    cat: 'Food' },
  picnic_basket: { id: 'picnic_basket', en: 'a picnic basket', tr: 'bir piknik sepeti',   pattern: 'Here is a picnic basket!',                img: 'picnic_basket', cat: 'Food' },
  blue_ball:     { id: 'blue_ball',     en: 'a blue ball',     tr: 'mavi bir top',        pattern: 'The blue ball is under the bridge!',      img: 'blue_ball',     cat: 'Objects' },
  sleepy_cat:    { id: 'sleepy_cat',    en: 'a sleepy cat',    tr: 'uykulu bir kedi',     pattern: 'Hello, sleepy cat!',                      img: 'sleepy_cat',    cat: 'Animals' },
  lulu_owl:      { id: 'lulu_owl',      en: 'a wise owl',      tr: 'bilge bir baykuş',    pattern: 'Listen carefully to the wise owl!',       img: 'lulu_owl',      cat: 'Animals' },
  white_duck:    { id: 'white_duck',    en: 'a white duck',    tr: 'beyaz bir ördek',     pattern: 'Look! A white duck is in the water.',     img: 'white_duck',    cat: 'Animals' },
  wooden_bridge: { id: 'wooden_bridge', en: 'a wooden bridge', tr: 'ahşap bir köprü',     pattern: 'Let us walk over the wooden bridge!',     img: 'wooden_bridge', cat: 'Places' },
  bakery:        { id: 'bakery',        en: 'a bakery',        tr: 'bir fırın',           pattern: 'The bakery smells so good!',              img: 'bakery',        cat: 'Places' },
  yellow_house:  { id: 'yellow_house',  en: 'a yellow house',  tr: 'sarı bir ev',         pattern: 'That is a yellow house.',                 img: 'yellow_house',  cat: 'Places' },
  stone_well:    { id: 'stone_well',    en: 'a stone well',    tr: 'taş bir kuyu',        pattern: 'There is a stone well next to the path.', img: 'stone_well',    cat: 'Places' },
  tall_tree:     { id: 'tall_tree',     en: 'a tall tree',     tr: 'uzun bir ağaç',       pattern: 'Apples grow behind the tall tree.',       img: 'tall_tree',     cat: 'Nature' },
  flower_bush:   { id: 'flower_bush',   en: 'a flower bush',   tr: 'çiçekli bir çalı',    pattern: 'Butterflies love the flower bush!',       img: 'flower_bush',   cat: 'Nature' },
  blue_boat:     { id: 'blue_boat',     en: 'a blue boat',     tr: 'mavi bir kayık',      pattern: 'There is a blue boat on the river.',      img: 'blue_boat',     cat: 'Objects' },
  wooden_bench:  { id: 'wooden_bench',  en: 'a wooden bench',  tr: 'ahşap bir bank',      pattern: 'I can sit on the wooden bench.',          img: 'wooden_bench',  cat: 'Objects' },
};

const WORD_LIST = Object.values(WORDS);

const LISTEN_ROUNDS = [
  { targetId: 'yellow_house', speech: 'Listen! Can you tap the yellow house?', html: 'Can you tap the <strong>yellow house</strong>?', tr: 'Sarı eve dokunabilir misin?' },
  { targetId: 'blue_boat',    speech: 'Listen! Find the blue boat on the water!', html: 'Find the <strong>blue boat</strong> on the water!', tr: 'Suyun üzerindeki mavi kayığı bul!' },
  { targetId: 'stone_well',   speech: 'Listen! Tap the stone well next to the path!', html: 'Tap the <strong>stone well</strong> next to the path!', tr: 'Patikanın yanındaki taş kuyuya dokun!' },
];

const SPRING_SCORE = {
  bpm: 74, gain: 0.38, seed: 29,
  bars: [
    { beats: 4, chord: [53, 57, 60, 65], bass: [[0, 41], [2, 45]], melody: [[0.5, 69], [1.5, 72], [2.5, 74], [3.5, 72]] },
    { beats: 4, chord: [55, 60, 64, 67], bass: [[0, 48], [2, 43]], melody: [[0.5, 76], [2.0, 72], [3.0, 69]] },
    { beats: 4, chord: [50, 57, 60, 65], bass: [[0, 50], [2, 45]], melody: [[0.5, 69], [1.5, 70], [2.5, 69], [3.5, 65]] },
    { beats: 4, chord: [55, 58, 62, 67], bass: [[0, 46], [2, 48]], melody: [[0.5, 67], [2.0, 69], [3.0, 67]] },
  ],
};

// ---- 2. Main Game Controller ----
export function initVillageGame({
  H, miloHero, interactables, clickMark, picnicSpot, brookX, bridgeRoute,
  openVillage, unfoldPicnicFinale, isPicnicUnfolded, spawnConfetti,
}) {
  const STORAGE_KEY = 'ceyling_progress_v1';
  const params = new URLSearchParams(location.search);
  const demo = params.get('demo');

  const state = {
    discovered: new Set(),
    hasBall: false,
    applesFound: 0,
    quests: { cat_ball: 'new', baker_bread: 'new', gardener_apples: 'new', listen_owl: 'new' },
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
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')?.milo_village;
    if (saved) {
      if (Array.isArray(saved.discoveredIds)) {
        for (const id of saved.discoveredIds) if (WORDS[id]) state.discovered.add(id);
      }
      if (saved.owlDone) state.quests.listen_owl = 'done';
    }
  } catch { /* ignore */ }

  // ---- Audio ----
  const music = new FeltPianoPlayer(SPRING_SCORE);
  let preferredVoice = null;
  function pickEnglishVoice() {
    if (!('speechSynthesis' in window)) return null;
    const vs = window.speechSynthesis.getVoices();
    return vs.find((v) => /en[-_]GB/i.test(v.lang) && /female|libby|sonia|serena|martha|samantha|google/i.test(v.name)) ||
      vs.find((v) => /en[-_]US/i.test(v.lang) && /samantha|aria|jenny|google/i.test(v.name)) ||
      vs.find((v) => /^en/i.test(v.lang)) || null;
  }
  if ('speechSynthesis' in window) {
    preferredVoice = pickEnglishVoice();
    window.speechSynthesis.onvoiceschanged = () => { preferredVoice = pickEnglishVoice(); };
  }
  let currentAudio = null;
  let audioSeqToken = 0;
  function normSpeech(text) {
    return String(text || '')
      .replace(/<[^>]+>/g, '')
      .replace(/\s*\(\d+\/\d+\)\s*/g, ' ')
      .replace(/[^\w\s.,!?'-]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }
  function stopSpeech() {
    audioSeqToken += 1;
    if (currentAudio) {
      try { currentAudio.pause(); currentAudio.currentTime = 0; } catch { /* ignore */ }
      currentAudio = null;
    }
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
    }
  }
  function fallbackTTS(text) {
    if (!state.voiceEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/<[^>]+>/g, '').replace(/\s*\(\d+\/\d+\)\s*/g, ' ').replace(/[^\w\s.,!?'-]/g, ''));
      u.lang = preferredVoice?.lang || 'en-US';
      if (preferredVoice) u.voice = preferredVoice;
      u.rate = 0.86; u.pitch = 1.06; u.volume = 0.95;
      window.speechSynthesis.speak(u);
    } catch { /* ignore */ }
  }
  function playAudioSeq(files, fallbackText) {
    const token = ++audioSeqToken;
    let idx = 0;
    const playNext = () => {
      if (!state.voiceEnabled || token !== audioSeqToken || idx >= files.length) return;
      const a = new Audio(AUDIO_BASE + files[idx++]);
      a.volume = 0.96;
      currentAudio = a;
      a.addEventListener('ended', playNext, { once: true });
      a.play().catch(() => {
        if (token === audioSeqToken) { currentAudio = null; fallbackTTS(fallbackText); }
      });
    };
    playNext();
  }
  function speakEnglish(text, { clips = null } = {}) {
    if (!state.voiceEnabled) return;
    stopSpeech();
    if (Array.isArray(clips) && clips.length) {
      const files = clips.map((c) => AUDIO_MAP[normSpeech(c)]).filter(Boolean);
      if (files.length === clips.length) { playAudioSeq(files, text); return; }
    }
    const file = AUDIO_MAP[normSpeech(text)];
    if (file) { playAudioSeq([file], text); return; }
    fallbackTTS(text);
  }
  function playChime(notes = [72, 76, 79, 84]) {
    try { music.unlock(); if (!music.muted) music.chime(notes, { vel: 0.14, step: 0.075 }); } catch { /* ignore */ }
  }

  // ---- DOM ----
  const el = {
    splashOverlay: document.getElementById('splash-overlay'),
    btnSplashPlay: document.getElementById('btn-splash-play'),
    questHint: document.getElementById('quest-hint'),
    chipBasket: document.getElementById('chip-basket'),
    chipBread: document.getElementById('chip-bread'),
    chipApples: document.getElementById('chip-apples'),
    chipOwl: document.getElementById('chip-owl'),
    picnicActionBtn: document.getElementById('picnic-go-btn'),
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
    finaleBadges: document.getElementById('finale-badges'),
    finaleWords: document.getElementById('finale-words'),
    finaleExplore: document.getElementById('finale-explore'),
    finaleReplay: document.getElementById('finale-replay'),
    floatingPrompt: document.getElementById('floating-prompt'),
    listenBanner: document.getElementById('listen-banner'),
    listenRound: document.getElementById('listen-round'),
    listenPrompt: document.getElementById('listen-prompt'),
    listenTr: document.getElementById('listen-tr'),
    listenReplayBtn: document.getElementById('listen-replay-btn'),
    listenWordsBtn: document.getElementById('listen-words-btn'),
    listenTrBtn: document.getElementById('listen-tr-btn'),
    listenStopBtn: document.getElementById('listen-stop-btn'),
    questPinsLayer: document.getElementById('quest-pins-layer'),
  };

  // ---- Splash Curtain ----
  if (!state.splashOpen) el.splashOverlay.classList.remove('open');
  el.btnSplashPlay.addEventListener('click', (e) => {
    e.stopPropagation();
    state.splashOpen = false;
    el.splashOverlay.classList.remove('open');
    music.unlock();
    playChime([65, 69, 72, 77]);
    speakEnglish("Welcome to Milo's Paper Village! Let's help our friends!");
  });

  // ---- Pocket HUD ----
  function allQuestsDone() {
    return state.quests.cat_ball === 'done' && state.quests.baker_bread === 'done' && state.quests.gardener_apples === 'done';
  }
  function setTip(img, html) {
    el.questHint.innerHTML = `${stkImg(img)}<span>${html}</span>`;
  }
  function updateHUD() {
    el.wordCount.textContent = `${state.discovered.size}/${WORD_LIST.length}`;
    el.chipBasket.classList.toggle('filled', state.quests.cat_ball === 'done');
    el.chipBread.classList.toggle('filled', state.quests.baker_bread === 'done');
    el.chipApples.classList.toggle('filled', state.quests.gardener_apples === 'done');
    el.chipApples.querySelector('.chip-val').textContent = state.quests.gardener_apples === 'done' ? '3/3' : `${state.applesFound}/3`;
    const owlDone = state.quests.listen_owl === 'done';
    el.chipOwl.classList.toggle('filled', owlDone);
    el.chipOwl.querySelector('.chip-val').textContent = owlDone ? '3/3' : state.listen.active ? `${state.listen.round}/3` : '0/3';

    if (state.listen.active) { setTip('lulu_owl', 'Listen to <strong>Lulu</strong> &amp; tap the place!'); el.picnicActionBtn.hidden = true; }
    else if (state.finaleTriggered) { setTip('picnic_basket', owlDone ? '<strong>Picnic time!</strong> Collect all 15 stickers!' : 'Visit <strong>Lulu</strong> for Listen &amp; Find!'); el.picnicActionBtn.hidden = true; }
    else if (allQuestsDone()) { setTip('picnic_basket', 'Ready! Walk to the <strong>picnic clearing</strong>!'); el.picnicActionBtn.hidden = false; }
    else if (state.quests.cat_ball !== 'done' && state.hasBall) { setTip('blue_ball', 'Bring the ball back to <strong>Pip</strong>!'); el.picnicActionBtn.hidden = true; }
    else if (state.quests.gardener_apples !== 'done' && state.applesFound >= 3) { setTip('red_apple', 'Bring 3 apples to <strong>Otto</strong>!'); el.picnicActionBtn.hidden = true; }
    else if (state.quests.cat_ball === 'active') { setTip('blue_ball', 'Find the ball <strong>under</strong> the bridge!'); el.picnicActionBtn.hidden = true; }
    else if (state.quests.gardener_apples === 'active') { setTip('red_apple', `Find <strong>${3 - state.applesFound} more apple${3 - state.applesFound > 1 ? 's' : ''}</strong>!`); el.picnicActionBtn.hidden = true; }
    else { setTip('milo_hero', 'Tap pins &amp; objects to learn <strong>English</strong>!'); el.picnicActionBtn.hidden = true; }

    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      const doneCount = (state.quests.cat_ball === 'done' ? 1 : 0) + (state.quests.baker_bread === 'done' ? 1 : 0) + (state.quests.gardener_apples === 'done' ? 1 : 0);
      const prev = data.milo_village || { stars: 0, words: 0, discoveredIds: [] };
      const mergedIds = Array.from(new Set([...(prev.discoveredIds || []), ...state.discovered]));
      data.milo_village = {
        stars: Math.max(prev.stars || 0, state.finaleTriggered ? 3 : doneCount),
        words: Math.max(prev.words || 0, mergedIds.length),
        discoveredIds: mergedIds,
        owlDone: Boolean(prev.owlDone || owlDone),
        finale: Boolean(prev.finale || state.finaleTriggered),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch { /* ignore */ }
  }

  // ---- Word Discovery Card ----
  let wordTimer = null, currentWord = null;
  function showWordCard(wordId, { customLine = null, speak = true } = {}) {
    const w = WORDS[wordId]; if (!w) return;
    const isNew = !state.discovered.has(wordId);
    state.discovered.add(wordId);
    currentWord = w;
    el.wordEmoji.innerHTML = stkImg(w.img, w.en);
    el.wordEn.innerHTML = `${w.en}${isNew ? ' <span class="new-badge">NEW!</span>' : ''}`;
    el.wordPattern.textContent = customLine || w.pattern;
    el.wordTr.textContent = w.tr;
    el.wordTr.hidden = true;
    el.wordCard.classList.add('open');
    if (speak) speakEnglish(customLine || w.en);
    if (isNew) playChime([72, 76, 81]);
    updateHUD();
    clearTimeout(wordTimer);
    wordTimer = setTimeout(() => { if (!state.dialogueOpen) el.wordCard.classList.remove('open'); }, 6200);
  }
  el.wordTrBtn.addEventListener('click', (e) => { e.stopPropagation(); el.wordTr.hidden = !el.wordTr.hidden; });
  el.wordSpeakBtn.addEventListener('click', (e) => { e.stopPropagation(); if (currentWord) speakEnglish(`${currentWord.en}. ${currentWord.pattern}`); });
  el.wordCloseBtn.addEventListener('click', (e) => { e.stopPropagation(); el.wordCard.classList.remove('open'); });

  // ---- Dialogue Sheet ----
  let currentDlgSpeech = '';
  function openDialogue({ avatarImg, name, html, speech, tr, choices = [], buttonLabel = 'Got it!', buttonStyle = 'primary', secondaryButton = null, onClose = null }) {
    state.dialogueOpen = true; stopWalkTarget(); el.wordCard.classList.remove('open');
    el.dlgAvatar.innerHTML = stkImg(avatarImg, name);
    el.dlgName.textContent = name;
    el.dlgText.innerHTML = html;
    el.dlgTr.textContent = tr; el.dlgTr.hidden = true;
    currentDlgSpeech = speech;
    el.dlgChoices.innerHTML = ''; el.dlgActions.innerHTML = '';
    if (choices.length) {
      choices.forEach((ch) => {
        const btn = document.createElement('button');
        btn.className = 'paper-choice';
        btn.innerHTML = `<span class="choice-icon">${stkImg(ch.img)}</span><span class="choice-text">${ch.label}</span><span class="choice-say" title="Listen">${svgIcon('ico-speaker', 'ico ico-sm')}</span>`;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (e.target.closest('.choice-say')) { speakEnglish(ch.speak || ch.label); return; }
          ch.onPick(btn);
        });
        el.dlgChoices.appendChild(btn);
      });
    } else {
      if (secondaryButton) {
        const sec = document.createElement('button'); sec.className = 'cy-btn sm'; sec.textContent = secondaryButton.label;
        sec.addEventListener('click', (e) => { e.stopPropagation(); closeDialogue(); secondaryButton.onClick?.(); });
        el.dlgActions.appendChild(sec);
      }
      const ok = document.createElement('button'); ok.className = `cy-btn ${buttonStyle} sm`; ok.textContent = buttonLabel;
      ok.addEventListener('click', (e) => { e.stopPropagation(); closeDialogue(); onClose?.(); });
      el.dlgActions.appendChild(ok);
    }
    el.dialogue.classList.add('open');
    speakEnglish(speech);
  }
  function closeDialogue() { state.dialogueOpen = false; el.dialogue.classList.remove('open'); }
  el.dlgTrBtn.addEventListener('click', (e) => { e.stopPropagation(); el.dlgTr.hidden = !el.dlgTr.hidden; });
  el.dlgSpeakBtn.addEventListener('click', (e) => { e.stopPropagation(); if (currentDlgSpeech) speakEnglish(currentDlgSpeech); });

  // ---- Lulu Listen & Find ----
  function renderListenBanner({ speak = true } = {}) {
    const r = LISTEN_ROUNDS[state.listen.round]; if (!r) return;
    el.listenRound.textContent = `${state.listen.round + 1} / ${LISTEN_ROUNDS.length}`;
    el.listenPrompt.innerHTML = state.listen.showWords ? r.html : 'Listen carefully and tap the right place in the village!';
    el.listenTr.textContent = r.tr; el.listenTr.hidden = !state.listen.showTr;
    el.listenWordsBtn.classList.toggle('active', state.listen.showWords);
    el.listenTrBtn.classList.toggle('active', state.listen.showTr);
    el.listenBanner.classList.add('open');
    if (speak) speakEnglish(r.speech);
  }
  function startListeningChallenge() {
    closeDialogue(); el.wordCard.classList.remove('open');
    state.listen.active = true; state.listen.round = 0; state.listen.showWords = false; state.listen.showTr = false;
    if (state.quests.listen_owl !== 'done') state.quests.listen_owl = 'active';
    playChime([69, 74, 78]); updateHUD(); renderListenBanner({ speak: true });
  }
  function stopListeningChallenge() {
    state.listen.active = false; el.listenBanner.classList.remove('open');
    if (state.quests.listen_owl === 'active') state.quests.listen_owl = 'new';
    updateHUD();
  }
  function handleListenHit(item) {
    const r = LISTEN_ROUNDS[state.listen.round]; if (!r || item.id !== r.targetId) return false;
    bouncePiece(item); spawnConfetti(item.x, item.z, 22); playChime([72, 76, 79, 84]);
    showWordCard(item.wordId, { customLine: `Great listening! You found ${WORDS[item.wordId].en}!`, speak: false });
    state.listen.round += 1; state.listen.showWords = false; state.listen.showTr = false;
    if (state.listen.round >= LISTEN_ROUNDS.length) {
      state.listen.active = false; state.quests.listen_owl = 'done'; el.listenBanner.classList.remove('open');
      const lulu = interactables.find((x) => x.id === 'npc_lulu'); if (lulu) spawnConfetti(lulu.x, lulu.z, 28);
      updateHUD();
      setTimeout(() => openDialogue({
        avatarImg: 'lulu_owl', name: 'Lulu the Owl',
        html: 'Hoo-hoo! Amazing ears! You found all three places and earned the <strong>Golden Owl Badge</strong>!',
        speech: 'Hoo-hoo! Amazing ears! You earned the Golden Owl Badge!',
        tr: 'Hu-hu! Harika kulaklar! Altın Baykuş Rozetini kazandın!',
        buttonLabel: 'Thank you, Lulu!', buttonStyle: 'teal',
      }), 650);
    } else {
      updateHUD();
      const next = LISTEN_ROUNDS[state.listen.round];
      speakEnglish(`Great job! Next one! ${next.speech}`);
      setTimeout(() => { if (state.listen.active) renderListenBanner({ speak: false }); }, 750);
    }
    return true;
  }
  el.listenReplayBtn.addEventListener('click', (e) => { e.stopPropagation(); const r = LISTEN_ROUNDS[state.listen.round]; if (r) speakEnglish(r.speech); });
  el.listenWordsBtn.addEventListener('click', (e) => { e.stopPropagation(); state.listen.showWords = !state.listen.showWords; renderListenBanner({ speak: false }); });
  el.listenTrBtn.addEventListener('click', (e) => { e.stopPropagation(); state.listen.showTr = !state.listen.showTr; renderListenBanner({ speak: false }); });
  el.listenStopBtn.addEventListener('click', (e) => { e.stopPropagation(); stopListeningChallenge(); });
  el.chipOwl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (state.splashOpen || state.albumOpen || state.finaleModalOpen || state.dialogueOpen) return;
    if (state.listen.active) { const r = LISTEN_ROUNDS[state.listen.round]; if (r) speakEnglish(r.speech); return; }
    const lulu = interactables.find((x) => x.id === 'npc_lulu'); if (lulu) handleLuluOwl(lulu);
  });

  // ---- Tabbed Scrapbook Word Binder (v3) ----
  function renderAlbum(cat = state.albumCat) {
    state.albumCat = cat;
    const total = WORD_LIST.length, foundCount = state.discovered.size;
    el.albumProgress.textContent = `${foundCount} / ${total}`;
    el.albumBig.textContent = String(foundCount);
    el.albumFill.style.width = `${Math.round((foundCount / total) * 100)}%`;
    el.albumCatLabel.textContent = cat === 'All' ? 'All Stickers' : `${cat} Stickers`;
    el.albumTabs.querySelectorAll('.cy-idx-tab').forEach((t) => t.classList.toggle('active', t.dataset.cat === cat));

    const list = cat === 'All' ? WORD_LIST : WORD_LIST.filter((w) => w.cat === cat);
    el.albumGrid.innerHTML = list.map((w) => {
      const found = state.discovered.has(w.id);
      return `<button type="button" class="cy-sticker ${found ? '' : 'blind'}" ${found ? `data-word="${w.id}"` : 'disabled'}>
        <div class="cy-st-ico">${stkImg(w.img, found ? w.en : '')}</div>
        <div class="cy-st-en">${found ? w.en : '? ? ?'}</div>
        <div class="cy-st-tr">${found ? w.tr : w.cat}</div>
      </button>`;
    }).join('');
    el.albumGrid.querySelectorAll('[data-word]').forEach((b) => {
      b.addEventListener('click', () => { const w = WORDS[b.dataset.word]; if (w) speakEnglish(`${w.en}. ${w.pattern}`); });
    });
  }
  function toggleAlbum(open) {
    state.albumOpen = open ?? !state.albumOpen;
    if (state.albumOpen) { stopWalkTarget(); renderAlbum(state.albumCat); el.albumOverlay.classList.add('open'); }
    else el.albumOverlay.classList.remove('open');
  }
  el.btnAlbum.addEventListener('click', (e) => { e.stopPropagation(); toggleAlbum(true); });
  el.albumClose.addEventListener('click', (e) => { e.stopPropagation(); toggleAlbum(false); });
  el.albumOverlay.addEventListener('click', (e) => { if (e.target === el.albumOverlay) toggleAlbum(false); });
  el.albumTabs.querySelectorAll('.cy-idx-tab').forEach((tab) => {
    tab.addEventListener('click', (e) => { e.stopPropagation(); renderAlbum(tab.dataset.cat); });
  });

  // ---- Top-Right Controls ----
  el.btnVoice.addEventListener('click', (e) => {
    e.stopPropagation(); state.voiceEnabled = !state.voiceEnabled;
    el.btnVoice.classList.toggle('muted', !state.voiceEnabled);
    el.icoVoiceUse.innerHTML = `<use href="#${state.voiceEnabled ? 'ico-speaker' : 'ico-speaker-off'}"/>`;
    el.labelVoice.textContent = state.voiceEnabled ? 'Voice' : 'Muted';
    if (!state.voiceEnabled) stopSpeech();
  });
  el.btnMusic.addEventListener('click', (e) => {
    e.stopPropagation(); state.musicEnabled = !state.musicEnabled;
    el.btnMusic.classList.toggle('active', state.musicEnabled);
    el.labelMusic.textContent = state.musicEnabled ? 'Music On' : 'Music';
    if (state.musicEnabled) { music.unlock(); music.setMuted(false); if (!state.musicStarted) { state.musicStarted = true; music.start(); } }
    else music.setMuted(true);
  });
  el.btnFold.addEventListener('click', (e) => {
    e.stopPropagation(); state.bookOpen = !state.bookOpen;
    openVillage(state.bookOpen, isPicnicUnfolded());
    el.labelFold.textContent = state.bookOpen ? 'Fold' : 'Open';
  });

  // ---- Two-Page Pop-Up Book Closing Finale (v3) ----
  function triggerPicnicFinale() {
    if (state.finaleTriggered) return;
    state.finaleTriggered = true;
    state.discovered.add('picnic_basket');
    if (state.listen.active) stopListeningChallenge();
    unfoldPicnicFinale();
    playChime([65, 69, 72, 77, 81, 84]);
    updateHUD();
    speakEnglish('Hooray! Welcome to the picnic! You helped everyone in the paper village!');

    setTimeout(() => {
      const owlDone = state.quests.listen_owl === 'done';
      el.finaleBadges.innerHTML =
        (owlDone ? `<span class="cy-earn-badge">${stkImg('lulu_owl')} Owl Badge 3/3</span>` : '') +
        `<span class="cy-earn-badge" style="border-color:var(--cy-sage);color:var(--cy-sage)">${svgIcon('ico-book', 'ico ico-sm')} ${state.discovered.size}/${WORD_LIST.length} Kelime</span>`;
      const items = [
        ['blue_ball', '<strong>under</strong> the bridge — <em>a blue ball</em>', 'The blue ball is under the bridge!'],
        ['warm_bread', '<strong>Can I have</strong> a warm bread, <strong>please</strong>?', 'Can I have a warm bread, please?'],
        ['red_apple', '<strong>three red apples</strong> — <em>behind the tree</em>', 'Three red apples behind the tall tree!'],
        ['picnic_basket', '<strong>Here you are! Thank you!</strong>', 'Here you are! Thank you!'],
      ];
      el.finaleWords.innerHTML = items.map(([img, html, sayText]) =>
        `<li><button type="button" class="cy-pattern-btn" data-say="${sayText}">${stkImg(img)}<span style="flex:1">${html}</span>${svgIcon('ico-speaker', 'ico ico-sm')}</button></li>`
      ).join('');
      el.finaleWords.querySelectorAll('[data-say]').forEach((b) => b.addEventListener('click', () => speakEnglish(b.dataset.say)));
      state.finaleModalOpen = true;
      el.finaleOverlay.classList.add('open');
    }, 1250);
  }
  el.finaleExplore.addEventListener('click', (e) => { e.stopPropagation(); state.finaleModalOpen = false; el.finaleOverlay.classList.remove('open'); });
  el.finaleReplay.addEventListener('click', (e) => { e.stopPropagation(); location.reload(); });
  el.picnicActionBtn.addEventListener('click', (e) => { e.stopPropagation(); walkToSpot(picnicSpot[0] + 1.8, picnicSpot[1] + 2.6, () => triggerPicnicFinale()); });

  // ---- NPC Handlers ----
  function bouncePiece(item) { item.bounceT = 0.65; H.recordFlap?.({ size: 0.3, up: true, pan: 0, distance: 1 }); }
  function checkReady() { if (allQuestsDone() && !state.finaleTriggered) updateHUD(); }

  function handlePipCat(item) {
    state.discovered.add('sleepy_cat'); updateHUD();
    if (state.quests.cat_ball === 'done') {
      openDialogue({ avatarImg: 'sleepy_cat', name: 'Pip the Cat', html: 'Purr... Thank you for my <strong>blue ball</strong>! Enjoy the <strong>picnic basket</strong>!', speech: 'Purr! Thank you for my blue ball! Enjoy the picnic basket!', tr: 'Mırrr... Mavi topum için teşekkürler! Piknik sepetinin tadını çıkar!' });
      return;
    }
    if (state.hasBall) {
      state.quests.cat_ball = 'done'; state.discovered.add('picnic_basket');
      spawnConfetti(item.x, item.z, 22); playChime([72, 76, 79, 84]); updateHUD();
      openDialogue({ avatarImg: 'sleepy_cat', name: 'Pip the Cat', html: 'Meow! You found my <strong>blue ball</strong>! Here is a <strong>picnic basket</strong> for you!', speech: 'Meow! You found my blue ball! Thank you! Here is a picnic basket for you!', tr: 'Miyav! Mavi topumu buldun! İşte senin için bir piknik sepeti!', buttonLabel: 'Thank you, Pip!', onClose: checkReady });
      return;
    }
    state.quests.cat_ball = 'active'; updateHUD();
    openDialogue({ avatarImg: 'sleepy_cat', name: 'Pip the Cat', html: 'Meow! Hello! Can you help me?<br>My <strong>blue ball</strong> is <span class="hl-prep">under</span> the <strong>bridge</strong>!', speech: 'Meow! Hello! Can you help me? My blue ball is under the bridge!', tr: 'Miyav! Merhaba! Mavi topum köprünün altında!', buttonLabel: "Let's look under the bridge!" });
  }

  function handleBellaBaker(item) {
    state.discovered.add('bakery'); updateHUD();
    if (state.quests.baker_bread === 'done') {
      openDialogue({ avatarImg: 'bella_baker', name: 'Bella the Baker', html: 'Enjoy your <strong>warm bread</strong> at the picnic!', speech: 'Enjoy your warm bread at the picnic!', tr: 'Piknikte sıcak ekmeğinin tadını çıkar!' });
      return;
    }
    openDialogue({
      avatarImg: 'bella_baker', name: 'Bella the Baker',
      html: 'Hello! Welcome to my <strong>bakery</strong>!<br>What do you need for the picnic? Tap the right card:',
      speech: 'Hello! Welcome to my bakery! What do you need for the picnic?',
      tr: 'Merhaba! Fırınıma hoş geldin! Piknik için neye ihtiyacın var?',
      choices: [
        { img: 'warm_bread', label: '"Can I have a <strong>warm bread</strong>, please?"', speak: 'Can I have a warm bread, please?',
          onPick: () => {
            state.quests.baker_bread = 'done'; state.discovered.add('warm_bread');
            spawnConfetti(item.x, item.z, 22); playChime([72, 76, 79, 84]); updateHUD();
            openDialogue({ avatarImg: 'bella_baker', name: 'Bella the Baker', html: '<strong>Here you are!</strong> One <strong>warm bread</strong> for your picnic!', speech: 'Here you are! One warm bread for your picnic!', tr: 'Buyur! Pikniğin için bir sıcak ekmek!', buttonLabel: 'Thank you, Bella!', onClose: checkReady });
          },
        },
        { img: 'yellow_hat', label: '"Can I have a <strong>yellow hat</strong>, please?"', speak: 'Can I have a yellow hat, please?',
          onPick: (btn) => { btn.classList.add('wiggle'); setTimeout(() => btn.classList.remove('wiggle'), 500); el.dlgText.innerHTML = 'Haha! You cannot eat a <strong>yellow hat</strong>! Try again!'; el.dlgTr.textContent = 'Haha! Sarı bir şapkayı yiyemezsin! Tekrar dene!'; currentDlgSpeech = 'Haha! You cannot eat a yellow hat! Try again!'; speakEnglish(currentDlgSpeech); },
        },
        { img: 'brown_boot', label: '"Can I have a <strong>brown boot</strong>, please?"', speak: 'Can I have a brown boot, please?',
          onPick: (btn) => { btn.classList.add('wiggle'); setTimeout(() => btn.classList.remove('wiggle'), 500); el.dlgText.innerHTML = 'Oops! That is a <strong>brown boot</strong>! Ask politely for food!'; el.dlgTr.textContent = 'Ops! O kahverengi bir bot! Kibar bir şekilde yiyecek iste!'; currentDlgSpeech = 'Oops! That is a brown boot! Try again!'; speakEnglish(currentDlgSpeech); },
        },
      ],
    });
  }

  function handleOttoGardener(item) {
    state.discovered.add('tall_tree'); updateHUD();
    if (state.quests.gardener_apples === 'done') {
      openDialogue({ avatarImg: 'otto_gardener', name: 'Otto the Gardener', html: 'Those <strong>three red apples</strong> are super sweet! Have a fun picnic!', speech: 'Those three red apples are super sweet! Have a fun picnic!', tr: 'O üç kırmızı elma çok tatlı! İyi piknikler!' });
      return;
    }
    if (state.applesFound >= 3) {
      state.quests.gardener_apples = 'done'; state.discovered.add('red_apple');
      spawnConfetti(item.x, item.z, 22); playChime([72, 76, 79, 84]); updateHUD();
      openDialogue({ avatarImg: 'otto_gardener', name: 'Otto the Gardener', html: 'Great job! <strong>One, two, three red apples!</strong> Take them to the picnic!', speech: 'Great job! One, two, three red apples! Take them to the picnic!', tr: 'Harika iş! Bir, iki, üç kırmızı elma! Onları pikniğe götür!', buttonLabel: 'Thank you, Otto!', onClose: checkReady });
      return;
    }
    state.quests.gardener_apples = 'active'; updateHUD();
    const left = 3 - state.applesFound;
    openDialogue({ avatarImg: 'otto_gardener', name: 'Otto the Gardener', html: `Hello, friend! Look <span class="hl-prep">behind</span> the orchard trees!<br>Can you find <strong>${left === 3 ? 'three' : left} red apple${left > 1 ? 's' : ''}</strong>?`, speech: `Hello! Look behind the orchard trees! Can you find ${left === 3 ? 'three' : left} red ${left > 1 ? 'apples' : 'apple'}?`, tr: 'Merhaba arkadaşım! Meyve ağaçlarının arkasına bak! Üç kırmızı elma bulabilir misin?', buttonLabel: 'I will find them!' });
  }

  function handleLuluOwl() {
    state.discovered.add('lulu_owl'); updateHUD();
    const won = state.quests.listen_owl === 'done';
    openDialogue({
      avatarImg: 'lulu_owl', name: 'Lulu the Owl',
      html: won ? 'Hoo-hoo! You already earned my <strong>Golden Owl Badge</strong>! Want to play again?' : 'Hoo-hoo! I am <strong>Lulu the Wise Owl</strong>.<br>Let us play <strong>Listen &amp; Find</strong>! Tap the right place you hear!',
      speech: won ? 'Hoo-hoo! Want to play Listen and Find again?' : 'Hoo-hoo! Let us play Listen and Find! Tap the place you hear!',
      tr: won ? 'Hu-hu! Tekrar oynamak ister misin?' : 'Hu-hu! Dinle ve Bul oynayalım! Duyduğun yere dokun!',
      buttonLabel: won ? 'Play Again!' : 'Start Listening!', buttonStyle: 'teal', secondaryButton: { label: 'Maybe Later' },
      onClose: () => startListeningChallenge(),
    });
  }

  function collectItem(item) {
    if (item.collected) return;
    item.collected = true; item.collectAnim = 0.001;
    spawnConfetti(item.x, item.z, 14); playChime([76, 79, 84]);
    if (item.id === 'item_ball') { state.hasBall = true; showWordCard('blue_ball', { customLine: 'You found the blue ball under the bridge!' }); }
    else if (item.id.startsWith('item_apple_')) {
      state.applesFound += 1;
      showWordCard('red_apple', { customLine: ['One red apple!', 'Two red apples!', 'Three red apples! Bring them to Otto!'][Math.min(2, state.applesFound - 1)] });
    }
    updateHUD();
  }

  function interactWith(item) {
    if (!item || item.collected) return;
    dismissStartHint();
    if (state.listen.active) {
      if (handleListenHit(item)) return;
      if (item.id === 'npc_lulu') { const r = LISTEN_ROUNDS[state.listen.round]; if (r) speakEnglish(r.speech); bouncePiece(item); return; }
      if (item.type === 'discover') {
        bouncePiece(item); const w = WORDS[item.wordId], r = LISTEN_ROUNDS[state.listen.round];
        showWordCard(item.wordId, { customLine: `That is ${w.en}! Keep listening for Lulu!`, speak: false });
        if (r) speakEnglish(`Ooh, that is ${w.en}! Try again! ${r.speech}`, { clips: [w.en, r.speech] }); return;
      }
    }
    bouncePiece(item);
    if (item.type === 'npc') {
      if (item.id === 'npc_pip') handlePipCat(item);
      else if (item.id === 'npc_bella') handleBellaBaker(item);
      else if (item.id === 'npc_otto') handleOttoGardener(item);
      else if (item.id === 'npc_lulu') handleLuluOwl(item);
      return;
    }
    if (item.type === 'collectible') { collectItem(item); return; }
    showWordCard(item.wordId);
  }

  // ---- Smart Bridge Auto-Routing + Tap-to-Walk ----
  let walkQueue = [], clickFade = 0;
  function stopWalkTarget() { walkQueue = []; window.__papercraft?.steer(null); }
  function walkToSpot(x, z, onArrive = null) {
    const cx = THREE.MathUtils.clamp(x, H.walkArea.x0 + 0.5, H.walkArea.x1 - 0.5);
    const cz = THREE.MathUtils.clamp(z, H.walkArea.z0 + 0.5, H.walkArea.z1 - 0.5);
    const hp = window.__papercraft?.heroPos;
    const queue = [];
    if (hp && typeof brookX === 'function' && bridgeRoute) {
      const hs = hp.x - brookX(hp.z), gs = cx - brookX(cz);
      if (Math.abs(hs) > 1.25 && Math.abs(gs) > 1.25 && hs * gs < 0) {
        const es = bridgeRoute.east[0] - brookX(bridgeRoute.east[1]);
        const goingEastToWest = hs * es > 0;
        const hops = goingEastToWest
          ? [bridgeRoute.east, bridgeRoute.mid, bridgeRoute.west, ...(bridgeRoute.westBank && cz > -14 ? [bridgeRoute.westBank] : [])]
          : [...(bridgeRoute.westBank && hp.z > -14 ? [bridgeRoute.westBank] : []), bridgeRoute.west, bridgeRoute.mid, bridgeRoute.east];
        for (const [wx, wz] of hops) queue.push({ x: wx, z: wz, onArrive: null, lastDist: Infinity, stallT: 0, isWaypoint: true });
      }
    }
    queue.push({ x: cx, z: cz, onArrive, lastDist: Infinity, stallT: 0, isWaypoint: false });
    walkQueue = queue;
    clickMark.position.set(cx, 0.04, cz); clickMark.visible = true; clickFade = 1.0;
    dismissStartHint();
  }
  function walkToAndInteract(item) {
    const hp = window.__papercraft?.heroPos;
    if (!hp || Math.hypot(hp.x - item.x, hp.z - item.z) <= item.radius) { interactWith(item); return; }
    const ang = Math.atan2(hp.z - item.z, hp.x - item.x), appr = Math.min(item.radius * 0.52, 2.4);
    walkToSpot(item.x + Math.cos(ang) * appr, item.z + Math.sin(ang) * appr, () => interactWith(item));
  }
  function dismissStartHint() { if (!state.hintVisible) return; state.hintVisible = false; el.startHint?.classList.add('fade'); }

  // ---- Floating World Quest Pins ----
  const QUEST_PIN_SPECS = [
    { id: 'npc_pip', tag: 'Pip', kind: 'quest', yOff: 3.4 },
    { id: 'npc_bella', tag: 'Bella', kind: 'quest', yOff: 3.9 },
    { id: 'npc_otto', tag: 'Otto', kind: 'quest', yOff: 3.9 },
    { id: 'npc_lulu', tag: 'Lulu · Listen', kind: 'owl', yOff: 4.3 },
  ];
  const worldPins = QUEST_PIN_SPECS.map((spec) => {
    const item = interactables.find((x) => x.id === spec.id); if (!item || !el.questPinsLayer) return null;
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = `world-pin ${spec.kind}`;
    btn.innerHTML = `<span class="world-pin-inner"><span class="pin-disc"></span><span class="pin-tag">${spec.tag}</span></span>`;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (state.splashOpen || state.dialogueOpen || state.albumOpen || state.finaleModalOpen) return;
      if (spec.id === 'npc_lulu') handleLuluOwl(item); else walkToAndInteract(item);
    });
    el.questPinsLayer.appendChild(btn);
    return { spec, item, btn, disc: btn.querySelector('.pin-disc'), lastState: '' };
  }).filter(Boolean);
  function getPinState(id) {
    if (id === 'npc_pip') return state.quests.cat_ball === 'done' ? 'done' : state.hasBall ? 'ready' : 'open';
    if (id === 'npc_bella') return state.quests.baker_bread === 'done' ? 'done' : 'open';
    if (id === 'npc_otto') return state.quests.gardener_apples === 'done' ? 'done' : state.applesFound >= 3 ? 'ready' : 'open';
    if (id === 'npc_lulu') return state.quests.listen_owl === 'done' ? 'done' : 'owl';
    return 'open';
  }

  // ---- Input ----
  window.addEventListener('keydown', (e) => {
    if (state.splashOpen) return;
    if (/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(e.code)) { stopWalkTarget(); dismissStartHint(); }
    if (e.code === 'Escape') {
      if (state.albumOpen) toggleAlbum(false);
      else if (state.dialogueOpen) closeDialogue();
      else if (state.finaleModalOpen) { state.finaleModalOpen = false; el.finaleOverlay.classList.remove('open'); }
    }
  });
  const raycaster = new THREE.Raycaster(), groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const ndc = new THREE.Vector2(), hitPt = new THREE.Vector3();
  let pointerStart = null;
  H.renderer.domElement.addEventListener('pointerdown', (e) => { pointerStart = { x: e.clientX, y: e.clientY }; });
  H.renderer.domElement.addEventListener('pointerup', (e) => {
    if (!pointerStart) return;
    const distPx = Math.hypot(e.clientX - pointerStart.x, e.clientY - pointerStart.y); pointerStart = null;
    if (distPx > 10 || state.splashOpen || state.dialogueOpen || state.albumOpen || state.finaleModalOpen) return;
    const rect = H.renderer.domElement.getBoundingClientRect();
    ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1; ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, H.camera);
    const activeItems = interactables.filter((it) => !it.collected && it.handle.group.visible && (it.id !== 'finale_basket' || isPicnicUnfolded()));
    const hits = raycaster.intersectObjects(activeItems.map((it) => it.handle.group), true);
    let picked = hits.length ? hits[0].object.userData.interactable : null;
    const hasGroundHit = raycaster.ray.intersectPlane(groundPlane, hitPt);
    if (!picked && hasGroundHit) {
      let bestD = 2.8;
      for (const it of activeItems) { const d = Math.hypot(hitPt.x - it.x, hitPt.z - it.z); if (d < bestD) { bestD = d; picked = it; } }
    }
    if (picked) {
      if (state.listen.active && (picked.type === 'discover' || picked.id === 'npc_lulu')) { interactWith(picked); return; }
      walkToAndInteract(picked); return;
    }
    if (hasGroundHit) {
      if (allQuestsDone() && !state.finaleTriggered && Math.hypot(hitPt.x - picnicSpot[0], hitPt.z - picnicSpot[1]) < 4.5) {
        walkToSpot(picnicSpot[0] + 1.5, picnicSpot[1] + 2.2, () => triggerPicnicFinale()); return;
      }
      walkToSpot(hitPt.x, hitPt.z);
    }
  });

  // ---- Per-Frame Update ----
  const projV = new THREE.Vector3();
  let nearestPromptItem = null;
  el.floatingPrompt.addEventListener('click', (e) => {
    e.stopPropagation();
    if (state.splashOpen || state.albumOpen || state.finaleModalOpen || state.dialogueOpen) return;
    if (nearestPromptItem) interactWith(nearestPromptItem);
  });

  H.onStep((time, dt) => {
    const pc = window.__papercraft; if (!pc) return;
    const hp = pc.heroPos;
    const uiBusy = state.splashOpen || state.dialogueOpen || state.albumOpen || state.finaleModalOpen;

    if (walkQueue.length && !uiBusy) {
      const goal = walkQueue[0], dx = goal.x - hp.x, dz = goal.z - hp.z, d = Math.hypot(dx, dz);
      if (d < (goal.isWaypoint ? 1.45 : 0.85)) {
        walkQueue.shift();
        if (!walkQueue.length) { const cb = goal.onArrive; stopWalkTarget(); cb?.(); }
      } else {
        pc.steer(dx, dz);
        if (goal.lastDist - d < 0.025 * dt * 60) {
          goal.stallT += dt;
          if (goal.stallT > (goal.isWaypoint ? 0.55 : 0.65)) {
            if (goal.isWaypoint) walkQueue.shift();
            else { const cb = goal.onArrive; stopWalkTarget(); if (d < 5.5) cb?.(); }
          }
        } else { goal.stallT = 0; goal.lastDist = d; }
      }
    }
    if (clickMark.visible) {
      if (!walkQueue.length) clickFade = Math.max(0, clickFade - dt * 1.4);
      clickMark.material.opacity = clickFade * 0.68;
      if (clickFade <= 0.01) clickMark.visible = false;
    }
    for (const it of interactables) {
      if (it.bounceT > 0) { it.bounceT = Math.max(0, it.bounceT - dt); it.handle.pivot.rotation.x = Math.sin(it.bounceT * Math.PI * 4) * it.bounceT * 0.22; }
      if (it.type === 'collectible') {
        const holder = it.handle.pivot.children[0]?.userData?.cardHolder;
        if (!it.collected && holder) {
          holder.rotation.z = Math.sin(time * 2.1 + it.x) * 0.13;
          holder.rotation.y = Math.sin(time * 1.0 + it.z) * 0.34;
          holder.position.y = 0.06 + Math.sin(time * 2.8 + it.x) * 0.07;
        } else if (it.collectAnim > 0 && it.collectAnim < 1) {
          it.collectAnim = Math.min(1, it.collectAnim + dt / 0.68);
          const u = it.collectAnim, g = it.handle.group;
          if (u < 0.3) g.position.y = Math.sin((u / 0.3) * Math.PI) * 1.1;
          else {
            const k = (u - 0.3) / 0.7, e = k * k * (3 - 2 * k);
            g.position.x = THREE.MathUtils.lerp(it.x, hp.x, e); g.position.z = THREE.MathUtils.lerp(it.z, hp.z, e);
            g.position.y = THREE.MathUtils.lerp(0.8, hp.y + 3.2, e) + Math.sin(k * Math.PI) * 1.4;
            g.rotation.y += dt * 12; g.scale.setScalar(Math.max(0.01, 1 - Math.pow(k, 2.2)));
          }
          if (u >= 1) g.visible = false;
        }
      }
    }
    if (allQuestsDone() && !state.finaleTriggered && !state.dialogueOpen && Math.hypot(hp.x - picnicSpot[0], hp.z - picnicSpot[1]) < 4.4) triggerPicnicFinale();

    const rect = H.renderer.domElement.getBoundingClientRect();
    let best = null, bestD = 7.4;
    if (!uiBusy && !state.listen.active) {
      for (const it of interactables) {
        if (it.collected || !it.handle.group.visible || (it.id === 'finale_basket' && !isPicnicUnfolded())) continue;
        if (it.type !== 'npc' && it.type !== 'collectible') continue;
        const d = Math.hypot(hp.x - it.x, hp.z - it.z); if (d < bestD) { bestD = d; best = it; }
      }
    }
    nearestPromptItem = best;
    if (best) {
      projV.set(best.x, best.type === 'npc' ? 3.9 : 2.1, best.z).project(H.camera);
      if (projV.z < 1 && Math.abs(projV.x) < 0.92 && Math.abs(projV.y) < 0.88) {
        el.floatingPrompt.style.left = `${rect.left + (projV.x * 0.5 + 0.5) * rect.width}px`;
        el.floatingPrompt.style.top = `${rect.top + (-projV.y * 0.5 + 0.5) * rect.height}px`;
        const img = best.id === 'npc_lulu' ? 'lulu_owl' : best.id === 'npc_pip' ? 'sleepy_cat' : best.id === 'npc_bella' ? 'bella_baker' : best.id === 'npc_otto' ? 'otto_gardener' : (WORDS[best.wordId]?.img || 'red_apple');
        el.floatingPrompt.innerHTML = `${stkImg(img)}<span>${best.label}</span>`;
        el.floatingPrompt.classList.add('show');
      } else el.floatingPrompt.classList.remove('show');
    } else el.floatingPrompt.classList.remove('show');

    for (const wp of worldPins) {
      if (uiBusy || state.listen.active || !state.bookOpen || nearestPromptItem === wp.item) { wp.btn.classList.remove('visible'); continue; }
      projV.set(wp.item.x, wp.spec.yOff, wp.item.z).project(H.camera);
      if (projV.z >= 1 || Math.abs(projV.x) >= 0.92 || projV.y <= -0.82 || projV.y >= 0.82) { wp.btn.classList.remove('visible'); continue; }
      const px = rect.left + (projV.x * 0.5 + 0.5) * rect.width, py = rect.top + (-projV.y * 0.5 + 0.5) * rect.height;
      if (py < 90 && (px < 300 || px > rect.width - 360)) { wp.btn.classList.remove('visible'); continue; }
      wp.btn.style.left = `${px}px`; wp.btn.style.top = `${py}px`;
      const st = getPinState(wp.spec.id);
      if (st !== wp.lastState) {
        wp.lastState = st;
        wp.btn.classList.toggle('done', st === 'done'); wp.btn.classList.toggle('ready', st === 'ready'); wp.btn.classList.toggle('owl', st === 'owl');
        wp.disc.innerHTML = st === 'done' ? svgIcon('ico-star', 'ico ico-sm') : st === 'owl' ? stkImg('lulu_owl') : st === 'ready' ? svgIcon('ico-check', 'ico ico-sm') : '!';
      }
      wp.btn.classList.add('visible');
    }
  });

  updateHUD();

  if (demo === 'binder') setTimeout(() => { state.discovered.add('red_apple'); state.discovered.add('warm_bread'); state.discovered.add('sleepy_cat'); state.discovered.add('lulu_owl'); state.discovered.add('yellow_house'); state.discovered.add('wooden_bridge'); state.discovered.add('tall_tree'); updateHUD(); toggleAlbum(true); }, 650);
  else if (demo === 'listen') setTimeout(() => startListeningChallenge(), 850);
  else if (demo === 'finale') setTimeout(() => { state.quests.cat_ball = 'done'; state.quests.baker_bread = 'done'; state.quests.gardener_apples = 'done'; state.quests.listen_owl = 'done'; state.discovered.add('red_apple'); state.discovered.add('warm_bread'); state.discovered.add('blue_ball'); state.discovered.add('lulu_owl'); triggerPicnicFinale(); }, 750);

  window.__ceylingGame = { state, toggleAlbum, startListening: startListeningChallenge, triggerFinale: triggerPicnicFinale };
}
