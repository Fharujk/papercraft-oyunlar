// Ceyling: Sunny Schoolyard v3 — Interactive English Discovery & Story Engine
// UI Template v3 (Splash Curtain, Pocket HUD, Tabbed Scrapbook Binder, Two-Page Finale)
// + 17 real handcrafted die-cut papercraft PNG stickers + Pipi the Parrot Listen & Find.

import * as THREE from 'three';
import { FeltPianoPlayer } from 'papercraft/lib/paper-music.js';
import { AUDIO_BASE, AUDIO_MAP } from './audio-map.js';

const STK = (name) => name === 'milo_hero'
  ? '../assets/stickers/milo_hero.png'
  : `../assets/stickers/schoolyard/${name}.png`;
const stkImg = (name, alt = '') => `<img class="stk-img" src="${STK(name)}" alt="${alt}">`;
const svgIcon = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;

export const WORDS = {
  yellow_pencil: { id: 'yellow_pencil', en: 'a yellow pencil', tr: 'sarı bir kalem',        pattern: 'This is a yellow pencil!',            img: 'yellow_pencil', cat: 'Classroom' },
  red_book:      { id: 'red_book',      en: 'a red book',      tr: 'kırmızı bir kitap',     pattern: 'I have a red book.',                  img: 'red_book',      cat: 'Classroom' },
  blue_ruler:    { id: 'blue_ruler',    en: 'a blue ruler',    tr: 'mavi bir cetvel',       pattern: 'Here is a blue ruler!',               img: 'blue_ruler',    cat: 'Classroom' },
  school_bag:    { id: 'school_bag',    en: 'a school bag',    tr: 'bir okul çantası',      pattern: 'That is my school bag.',              img: 'school_bag',    cat: 'Classroom' },
  chalkboard:    { id: 'chalkboard',    en: 'a chalkboard',    tr: 'bir yazı tahtası',      pattern: 'Look at the green chalkboard!',       img: 'chalkboard',    cat: 'Classroom' },
  school_desk:   { id: 'school_desk',   en: 'a wooden desk',   tr: 'ahşap bir sıra',        pattern: 'Sit down at the wooden desk.',        img: 'school_desk',   cat: 'Classroom' },
  schoolhouse:   { id: 'schoolhouse',   en: 'a school',        tr: 'bir okul',              pattern: 'Welcome to our sunny school!',        img: 'schoolhouse',   cat: 'Objects' },
  school_bus:    { id: 'school_bus',    en: 'a yellow bus',    tr: 'sarı bir okul servisi', pattern: 'Look! A yellow school bus!',          img: 'school_bus',    cat: 'Objects' },
  school_bell:   { id: 'school_bell',   en: 'a school bell',   tr: 'bir okul zili',         pattern: 'Ring the golden school bell!',        img: 'school_bell',   cat: 'Objects' },
  flagpole:      { id: 'flagpole',      en: 'a school flag',   tr: 'bir okul bayrağı',      pattern: 'The flag waves in the wind!',         img: 'flagpole',      cat: 'Objects' },
  soccer_goal:   { id: 'soccer_goal',   en: 'a soccer goal',   tr: 'bir futbol kalesi',     pattern: 'Kick the ball into the soccer goal!', img: 'soccer_goal',   cat: 'Playground' },
  slide:         { id: 'slide',         en: 'a blue slide',    tr: 'mavi bir kaydırak',     pattern: 'Let us play on the blue slide!',      img: 'slide',         cat: 'Playground' },
  plane_tree:    { id: 'plane_tree',    en: 'a big tree',      tr: 'büyük bir ağaç',        pattern: 'We read under the big tree.',         img: 'plane_tree',    cat: 'Nature' },
  parrot:        { id: 'parrot',        en: 'a clever parrot', tr: 'zeki bir papağan',      pattern: 'Listen carefully to Pipi the Parrot!', img: 'parrot',       cat: 'Nature' },
};

const WORD_LIST = Object.values(WORDS);

const LISTEN_ROUNDS = [
  { targetId: 'school_bus',  speech: 'Squawk! Listen! Can you tap the yellow school bus?', html: 'Can you tap the <strong>yellow school bus</strong>?', tr: 'Sarı okul servisine dokunabilir misin?' },
  { targetId: 'chalkboard',  speech: 'Squawk! Find the green chalkboard!',                 html: 'Find the <strong>green chalkboard</strong>!',           tr: 'Yeşil yazı tahtasını bul!' },
  { targetId: 'soccer_goal', speech: 'Squawk! Tap the soccer goal on the grass!',          html: 'Tap the <strong>soccer goal</strong> on the grass!',    tr: 'Çimlerin üzerindeki futbol kalesine dokun!' },
];

const SCHOOLYARD_SCORE = {
  bpm: 82, gain: 0.36, seed: 55,
  bars: [
    { beats: 4, chord: [48, 52, 55, 60], bass: [[0, 36], [2, 43]], melody: [[0.5, 64], [1.5, 67], [2.5, 72], [3.5, 67]] },
    { beats: 4, chord: [53, 57, 60, 64], bass: [[0, 41], [2, 45]], melody: [[0.5, 69], [2.0, 65], [3.0, 69]] },
    { beats: 4, chord: [55, 59, 62, 67], bass: [[0, 43], [2, 47]], melody: [[0.5, 71], [1.5, 67], [2.5, 65], [3.5, 62]] },
    { beats: 4, chord: [48, 52, 55, 60], bass: [[0, 36], [2, 43]], melody: [[0.5, 64], [2.0, 67], [3.0, 60]] },
  ],
};

export function initSchoolyardGame({
  H, interactables, clickMark, stageSpot, openSchoolyard, unfoldStarStage, isStageUnfolded, spawnConfetti,
}) {
  const STORAGE_KEY = 'ceyling_progress_v1';
  const WORLD_KEY = 'sunny_schoolyard';
  const params = new URLSearchParams(location.search);
  const demo = params.get('demo');

  const state = {
    discovered: new Set(),
    suppliesFound: 0,
    quests: { teacher_bag: 'new', friend_hello: 'new', command_window: 'new', listen_parrot: 'new' },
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
      if (saved.parrotDone) state.quests.listen_parrot = 'done';
    }
  } catch { /* ignore */ }

  const music = new FeltPianoPlayer(SCHOOLYARD_SCORE);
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

  const el = {
    splashOverlay: document.getElementById('splash-overlay'),
    btnSplashPlay: document.getElementById('btn-splash-play'),
    questHint: document.getElementById('quest-hint'),
    chipSupplies: document.getElementById('chip-supplies'),
    chipHello: document.getElementById('chip-hello'),
    chipCommand: document.getElementById('chip-command'),
    chipParrot: document.getElementById('chip-parrot'),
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

  if (!state.splashOpen) el.splashOverlay.classList.remove('open');
  el.btnSplashPlay.addEventListener('click', (e) => {
    e.stopPropagation(); state.splashOpen = false; el.splashOverlay.classList.remove('open');
    music.unlock(); playChime([60, 64, 67, 72]);
    speakEnglish('Welcome to Sunny Schoolyard! Let us meet Ms. Ada and our friends!');
  });

  function allQuestsDone() {
    return state.quests.teacher_bag === 'done' && state.quests.friend_hello === 'done' && state.quests.command_window === 'done';
  }
  function setTip(img, html) { el.questHint.innerHTML = `${stkImg(img)}<span>${html}</span>`; }
  function updateHUD() {
    el.wordCount.textContent = `${state.discovered.size}/${WORD_LIST.length}`;
    el.chipSupplies.classList.toggle('filled', state.quests.teacher_bag === 'done');
    el.chipSupplies.querySelector('.chip-val').textContent = state.quests.teacher_bag === 'done' ? '3/3' : `${state.suppliesFound}/3`;
    el.chipHello.classList.toggle('filled', state.quests.friend_hello === 'done');
    el.chipCommand.classList.toggle('filled', state.quests.command_window === 'done');
    const parrotDone = state.quests.listen_parrot === 'done';
    el.chipParrot.classList.toggle('filled', parrotDone);
    el.chipParrot.querySelector('.chip-val').textContent = parrotDone ? '3/3' : state.listen.active ? `${state.listen.round}/3` : '0/3';

    if (state.listen.active) { setTip('parrot', 'Listen to <strong>Pipi</strong> &amp; tap the item!'); el.stageGoBtn.hidden = true; }
    else if (state.finaleTriggered) { setTip('school_bell', parrotDone ? '<strong>Paper Star Day!</strong> Collect all 14!' : 'Visit <strong>Pipi</strong> for Listen &amp; Find!'); el.stageGoBtn.hidden = true; }
    else if (allQuestsDone()) { setTip('school_bell', 'Ready! Walk to the <strong>star circle</strong>!'); el.stageGoBtn.hidden = false; }
    else if (state.quests.teacher_bag !== 'done' && state.suppliesFound >= 3) { setTip('ms_ada', 'Bring 3 items back to <strong>Ms. Ada</strong>!'); el.stageGoBtn.hidden = true; }
    else if (state.quests.teacher_bag === 'active') { setTip('yellow_pencil', `Find pencil, book &amp; ruler (${state.suppliesFound}/3)!`); el.stageGoBtn.hidden = true; }
    else { setTip('milo_hero', 'Tap pins &amp; school items to learn <strong>English</strong>!'); el.stageGoBtn.hidden = true; }

    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      const doneCount = (state.quests.teacher_bag === 'done' ? 1 : 0) + (state.quests.friend_hello === 'done' ? 1 : 0) + (state.quests.command_window === 'done' ? 1 : 0);
      const prev = data[WORLD_KEY] || { stars: 0, words: 0, discoveredIds: [] };
      const mergedIds = Array.from(new Set([...(prev.discoveredIds || []), ...state.discovered]));
      data[WORLD_KEY] = {
        stars: Math.max(prev.stars || 0, state.finaleTriggered ? 3 : doneCount),
        words: Math.max(prev.words || 0, mergedIds.length),
        discoveredIds: mergedIds,
        parrotDone: Boolean(prev.parrotDone || parrotDone),
        finale: Boolean(prev.finale || state.finaleTriggered),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch { /* ignore */ }
  }

  let wordTimer = null, currentWord = null;
  function showWordCard(wordId, { customLine = null, speak = true } = {}) {
    const w = WORDS[wordId]; if (!w) return;
    const isNew = !state.discovered.has(wordId);
    state.discovered.add(wordId); currentWord = w;
    el.wordEmoji.innerHTML = stkImg(w.img, w.en);
    el.wordEn.innerHTML = `${w.en}${isNew ? ' <span class="new-badge">NEW!</span>' : ''}`;
    el.wordPattern.textContent = customLine || w.pattern;
    el.wordTr.textContent = w.tr; el.wordTr.hidden = true;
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

  let currentDlgSpeech = '';
  function openDialogue({ avatarImg, name, html, speech, tr, choices = [], buttonLabel = 'Got it!', buttonStyle = 'primary', secondaryButton = null, onClose = null }) {
    state.dialogueOpen = true; stopWalkTarget(); el.wordCard.classList.remove('open');
    el.dlgAvatar.innerHTML = stkImg(avatarImg, name);
    el.dlgName.textContent = name; el.dlgText.innerHTML = html;
    el.dlgTr.textContent = tr; el.dlgTr.hidden = true; currentDlgSpeech = speech;
    el.dlgChoices.innerHTML = ''; el.dlgActions.innerHTML = '';
    if (choices.length) {
      choices.forEach((ch) => {
        const btn = document.createElement('button'); btn.className = 'paper-choice';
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
    el.dialogue.classList.add('open'); speakEnglish(speech);
  }
  function closeDialogue() { state.dialogueOpen = false; el.dialogue.classList.remove('open'); }
  el.dlgTrBtn.addEventListener('click', (e) => { e.stopPropagation(); el.dlgTr.hidden = !el.dlgTr.hidden; });
  el.dlgSpeakBtn.addEventListener('click', (e) => { e.stopPropagation(); if (currentDlgSpeech) speakEnglish(currentDlgSpeech); });

  function renderListenBanner({ speak = true } = {}) {
    const r = LISTEN_ROUNDS[state.listen.round]; if (!r) return;
    el.listenRound.textContent = `${state.listen.round + 1} / ${LISTEN_ROUNDS.length}`;
    el.listenPrompt.innerHTML = state.listen.showWords ? r.html : 'Listen carefully and tap the right school item!';
    el.listenTr.textContent = r.tr; el.listenTr.hidden = !state.listen.showTr;
    el.listenWordsBtn.classList.toggle('active', state.listen.showWords);
    el.listenTrBtn.classList.toggle('active', state.listen.showTr);
    el.listenBanner.classList.add('open');
    if (speak) speakEnglish(r.speech);
  }
  function startListeningChallenge() {
    closeDialogue(); el.wordCard.classList.remove('open');
    state.listen.active = true; state.listen.round = 0; state.listen.showWords = false; state.listen.showTr = false;
    if (state.quests.listen_parrot !== 'done') state.quests.listen_parrot = 'active';
    playChime([72, 76, 81]); updateHUD(); renderListenBanner({ speak: true });
  }
  function stopListeningChallenge() {
    state.listen.active = false; el.listenBanner.classList.remove('open');
    if (state.quests.listen_parrot === 'active') state.quests.listen_parrot = 'new';
    updateHUD();
  }
  function handleListenHit(item) {
    const r = LISTEN_ROUNDS[state.listen.round]; if (!r || item.id !== r.targetId) return false;
    bouncePiece(item); spawnConfetti(item.x, item.z, 22); playChime([72, 76, 79, 84]);
    showWordCard(item.wordId, { customLine: `Awesome listening! You found ${WORDS[item.wordId].en}!`, speak: false });
    state.listen.round += 1; state.listen.showWords = false; state.listen.showTr = false;
    if (state.listen.round >= LISTEN_ROUNDS.length) {
      state.listen.active = false; state.quests.listen_parrot = 'done'; el.listenBanner.classList.remove('open');
      const p = interactables.find((x) => x.id === 'npc_parrot'); if (p) spawnConfetti(p.x, p.z, 28);
      updateHUD();
      setTimeout(() => openDialogue({
        avatarImg: 'parrot', name: 'Pipi the Parrot',
        html: 'Squawk! Brilliant ears! You found the <strong>yellow school bus</strong>, <strong>green chalkboard</strong>, and <strong>soccer goal</strong>!',
        speech: 'Squawk! Brilliant ears! You found all three school items!',
        tr: 'Ciyak! Harika kulaklar! Üçünü de buldun!',
        buttonLabel: 'Thank you, Pipi!', buttonStyle: 'teal',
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
  el.chipParrot.addEventListener('click', (e) => {
    e.stopPropagation();
    if (state.splashOpen || state.albumOpen || state.finaleModalOpen || state.dialogueOpen) return;
    if (state.listen.active) { const r = LISTEN_ROUNDS[state.listen.round]; if (r) speakEnglish(r.speech); return; }
    handlePipiParrot();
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
    openSchoolyard(state.bookOpen, isStageUnfolded());
    el.labelFold.textContent = state.bookOpen ? 'Fold' : 'Open';
  });

  function triggerFinale() {
    if (state.finaleTriggered) return;
    state.finaleTriggered = true; state.discovered.add('school_bell');
    if (state.listen.active) stopListeningChallenge();
    unfoldStarStage(); playChime([60, 64, 67, 72, 76, 79, 84]); updateHUD();
    speakEnglish('Hooray! Happy Paper Star Day! You finished Sunny Schoolyard!');
    setTimeout(() => {
      const parrotDone = state.quests.listen_parrot === 'done';
      el.finaleBadges.innerHTML =
        (parrotDone ? `<span class="cy-earn-badge">${stkImg('parrot')} Pipi Badge 3/3</span>` : '') +
        `<span class="cy-earn-badge" style="border-color:var(--cy-sage);color:var(--cy-sage)">${svgIcon('ico-book', 'ico ico-sm')} ${state.discovered.size}/${WORD_LIST.length} Kelime</span>`;
      const items = [
        ['yellow_pencil', '<strong>This is</strong> a yellow pencil, red book &amp; blue ruler!', 'This is a yellow pencil!'],
        ['sam_friend',    '<strong>Hello! What is your name?</strong> — I am Milo!', 'Hello! What is your name? I am Milo!'],
        ['school_bell',   '<strong>Open the window, please!</strong>', 'Open the window, please!'],
      ];
      el.finaleWords.innerHTML = items.map(([img, html, sayText]) =>
        `<li><button type="button" class="cy-pattern-btn" data-say="${sayText}">${stkImg(img)}<span style="flex:1">${html}</span>${svgIcon('ico-speaker', 'ico ico-sm')}</button></li>`
      ).join('');
      el.finaleWords.querySelectorAll('[data-say]').forEach((b) => b.addEventListener('click', () => speakEnglish(b.dataset.say)));
      state.finaleModalOpen = true; el.finaleOverlay.classList.add('open');
    }, 1250);
  }
  el.finaleExplore.addEventListener('click', (e) => { e.stopPropagation(); state.finaleModalOpen = false; el.finaleOverlay.classList.remove('open'); });
  el.finaleReplay.addEventListener('click', (e) => { e.stopPropagation(); location.reload(); });
  el.stageGoBtn.addEventListener('click', (e) => { e.stopPropagation(); walkToSpot(stageSpot[0], stageSpot[1] + 2.2, () => triggerFinale()); });

  function bouncePiece(item) { item.bounceT = 0.65; H.recordFlap?.({ size: 0.3, up: true, pan: 0, distance: 1 }); }
  function checkReady() { if (allQuestsDone() && !state.finaleTriggered) updateHUD(); }

  function handleMsAda(item) {
    state.discovered.add('school_bell'); updateHUD();
    if (state.quests.teacher_bag === 'done') {
      openDialogue({ avatarImg: 'ms_ada', name: 'Ms. Ada', html: 'Thank you for packing our <strong>pencil, book, and ruler</strong>!', speech: 'Thank you for packing our pencil, book, and ruler!', tr: 'Kalemimizi, kitabımızı ve cetvelimizi topladığın için teşekkürler!' }); return;
    }
    if (state.suppliesFound >= 3) {
      state.quests.teacher_bag = 'done'; spawnConfetti(item.x, item.z, 24); playChime([72, 76, 79, 84]); updateHUD();
      openDialogue({ avatarImg: 'ms_ada', name: 'Ms. Ada', html: 'Well done, Milo! <strong>A yellow pencil, a red book, and a blue ruler!</strong>', speech: 'Well done, Milo! A yellow pencil, a red book, and a blue ruler!', tr: 'Aferin Milo! Sarı bir kalem, kırmızı bir kitap ve mavi bir cetvel!', buttonLabel: 'Thank you, Ms. Ada!', onClose: checkReady }); return;
    }
    state.quests.teacher_bag = 'active'; updateHUD();
    const left = 3 - state.suppliesFound;
    openDialogue({ avatarImg: 'ms_ada', name: 'Ms. Ada', html: `Good morning! Can you find <strong>${left} classroom item${left > 1 ? 's' : ''}</strong>?<br>Look for the <strong>pencil, book, and ruler</strong>!`, speech: 'Good morning! Can you find the yellow pencil, red book, and blue ruler?', tr: 'Günaydın! Sarı kalem, kırmızı kitap ve mavi cetveli bulabilir misin?', buttonLabel: 'I will find them!' });
  }

  function handleSamFriend(item) {
    if (state.quests.friend_hello === 'done') {
      openDialogue({ avatarImg: 'sam_friend', name: 'Sam', html: '<strong>Nice to meet you, Milo!</strong> Let us play hopscotch!', speech: 'Nice to meet you, Milo! Let us play hopscotch!', tr: 'Tanıştığımıza memnun oldum Milo! Haydi seksek oynayalım!' }); return;
    }
    openDialogue({
      avatarImg: 'sam_friend', name: 'Sam',
      html: 'Hi there! <strong>Hello! What is your name?</strong><br>Tap the polite answer:',
      speech: 'Hello! What is your name?', tr: 'Merhaba! Senin adın ne? Nazik cevaba dokun:',
      choices: [
        { img: 'milo_hero', label: '"I am <strong>Milo</strong>! <strong>Nice to meet you!</strong>"', speak: 'I am Milo! Nice to meet you!',
          onPick: () => {
            state.quests.friend_hello = 'done'; state.discovered.add('school_desk'); spawnConfetti(item.x, item.z, 22); playChime([72, 76, 79, 84]); updateHUD();
            openDialogue({ avatarImg: 'sam_friend', name: 'Sam', html: '<strong>Nice to meet you too, Milo!</strong> We are friends now!', speech: 'Nice to meet you too, Milo! We are friends now!', tr: 'Ben de tanıştığımıza memnun oldum Milo! Artık arkadaşız!', buttonLabel: 'Yay, new friend!', onClose: checkReady });
          },
        },
        { img: 'school_bus', label: '"I am a <strong>yellow school bus</strong>!"', speak: 'I am a yellow school bus!',
          onPick: (btn) => { btn.classList.add('wiggle'); setTimeout(() => btn.classList.remove('wiggle'), 500); el.dlgText.innerHTML = 'Haha! You are not a <strong>school bus</strong>! Try saying your name!'; el.dlgTr.textContent = 'Haha! Sen bir okul servisi değilsin! Adını söylemeyi dene!'; currentDlgSpeech = 'Haha! You are not a school bus! Try again!'; speakEnglish(currentDlgSpeech); },
        },
        { img: 'blue_ruler', label: '"Good night, <strong>blue ruler</strong>!"', speak: 'Good night, blue ruler!',
          onPick: (btn) => { btn.classList.add('wiggle'); setTimeout(() => btn.classList.remove('wiggle'), 500); el.dlgText.innerHTML = 'Oops! It is sunny morning! Say hello and tell me your name!'; el.dlgTr.textContent = 'Ops! Güneşli bir sabah! Merhaba de ve adını söyle!'; currentDlgSpeech = 'Oops! Say hello and tell me your name!'; speakEnglish(currentDlgSpeech); },
        },
      ],
    });
  }

  function handleTomaFriend(item) {
    if (state.quests.command_window === 'done') {
      openDialogue({ avatarImg: 'toma_friend', name: 'Toma', html: 'Thank you for opening the window! The breeze feels great!', speech: 'Thank you for opening the window!', tr: 'Pencereyi açtığın için teşekkürler!' }); return;
    }
    openDialogue({
      avatarImg: 'toma_friend', name: 'Toma',
      html: 'Phew! It is warm in our classroom!<br>Which polite request opens the <strong>window</strong>?',
      speech: 'It is warm in our classroom! Which polite request opens the window?', tr: 'Sınıfımız çok sıcak! Pencereyi açmak için hangisini söyleriz?',
      choices: [
        { img: 'school_bell', label: '"<strong>Open the window</strong>, please!"', speak: 'Open the window, please!',
          onPick: () => {
            state.quests.command_window = 'done'; state.discovered.add('soccer_goal'); spawnConfetti(item.x, item.z, 22); playChime([72, 76, 79, 84]); updateHUD();
            openDialogue({ avatarImg: 'toma_friend', name: 'Toma', html: '<strong>Of course!</strong> Now fresh air comes in!', speech: 'Of course! Fresh air comes in! Great English!', tr: 'Tabii ki! İçeri taze hava geliyor!', buttonLabel: 'Thank you, Toma!', onClose: checkReady });
          },
        },
        { img: 'yellow_pencil', label: '"Eat the <strong>pencil</strong>, please!"', speak: 'Eat the pencil, please!',
          onPick: (btn) => { btn.classList.add('wiggle'); setTimeout(() => btn.classList.remove('wiggle'), 500); el.dlgText.innerHTML = 'Haha! We do not eat pencils! Try the request with <strong>window</strong>!'; el.dlgTr.textContent = 'Haha! Kalem yemeyiz!'; currentDlgSpeech = 'Haha! Try again!'; speakEnglish(currentDlgSpeech); },
        },
        { img: 'soccer_goal', label: '"Sit on the <strong>soccer goal</strong>, please!"', speak: 'Sit on the soccer goal, please!',
          onPick: (btn) => { btn.classList.add('wiggle'); setTimeout(() => btn.classList.remove('wiggle'), 500); el.dlgText.innerHTML = 'Silly! Ask politely to <strong>open the window</strong>!'; el.dlgTr.textContent = 'Şakacı! Nazikçe pencereyi açmayı iste!'; currentDlgSpeech = 'Ask politely to open the window!'; speakEnglish(currentDlgSpeech); },
        },
      ],
    });
  }

  function handlePipiParrot() {
    state.discovered.add('parrot'); updateHUD();
    const won = state.quests.listen_parrot === 'done';
    openDialogue({
      avatarImg: 'parrot', name: 'Pipi the Parrot',
      html: won ? 'Squawk! You already earned my <strong>Pipi Listening Badge</strong>! Play again?' : 'Squawk! I am <strong>Pipi the School Parrot</strong>.<br>Let us play <strong>Listen &amp; Find</strong>! Tap the school item you hear!',
      speech: won ? 'Squawk! Want to play Listen and Find again?' : 'Squawk! Let us play Listen and Find!',
      tr: won ? 'Ciyak! Tekrar oynamak ister misin?' : 'Ciyak! Dinle ve Bul oynayalım!',
      buttonLabel: won ? 'Play Again!' : 'Start Listening!', buttonStyle: 'teal', secondaryButton: { label: 'Maybe Later' },
      onClose: () => startListeningChallenge(),
    });
  }

  function collectSupply(item) {
    if (item.collected) return;
    item.collected = true; item.collectAnim = 0.001; state.suppliesFound += 1;
    spawnConfetti(item.x, item.z, 16); playChime([76, 79, 84]);
    showWordCard(item.wordId, { customLine: state.suppliesFound >= 3 ? `You found ${WORDS[item.wordId].en}! Bring all 3 to Ms. Ada!` : `This is ${WORDS[item.wordId].en}! (${state.suppliesFound}/3)` });
    updateHUD();
  }

  function interactWith(item) {
    if (!item || item.collected) return;
    dismissStartHint();
    if (state.listen.active) {
      if (handleListenHit(item)) return;
      if (item.id === 'npc_parrot') { const r = LISTEN_ROUNDS[state.listen.round]; if (r) speakEnglish(r.speech); bouncePiece(item); return; }
      if (item.type === 'discover') {
        bouncePiece(item); const w = WORDS[item.wordId], r = LISTEN_ROUNDS[state.listen.round];
        showWordCard(item.wordId, { customLine: `That is ${w.en}! Listen again for Pipi!`, speak: false });
        if (r) speakEnglish(`That is ${w.en}! Try again! ${r.speech}`, { clips: [w.en, r.speech] }); return;
      }
    }
    bouncePiece(item);
    if (item.type === 'npc') {
      if (item.id === 'npc_ada') handleMsAda(item);
      else if (item.id === 'npc_sam') handleSamFriend(item);
      else if (item.id === 'npc_toma') handleTomaFriend(item);
      else if (item.id === 'npc_parrot') handlePipiParrot();
      return;
    }
    if (item.type === 'collectible') { collectSupply(item); return; }
    showWordCard(item.wordId);
  }

  let walkGoal = null, clickFade = 0;
  function stopWalkTarget() { walkGoal = null; window.__papercraft?.steer(null); }
  function walkToSpot(x, z, onArrive = null) {
    const cx = THREE.MathUtils.clamp(x, H.walkArea.x0 + 0.5, H.walkArea.x1 - 0.5);
    const cz = THREE.MathUtils.clamp(z, H.walkArea.z0 + 0.5, H.walkArea.z1 - 0.5);
    walkGoal = { x: cx, z: cz, onArrive, lastDist: Infinity, stallT: 0 };
    clickMark.position.set(cx, 0.04, cz); clickMark.visible = true; clickFade = 1.0; dismissStartHint();
  }
  function walkToAndInteract(item) {
    const hp = window.__papercraft?.heroPos;
    if (!hp || Math.hypot(hp.x - item.x, hp.z - item.z) <= item.radius) { interactWith(item); return; }
    const ang = Math.atan2(hp.z - item.z, hp.x - item.x), appr = Math.min(item.radius * 0.52, 2.5);
    walkToSpot(item.x + Math.cos(ang) * appr, item.z + Math.sin(ang) * appr, () => interactWith(item));
  }
  function dismissStartHint() { if (!state.hintVisible) return; state.hintVisible = false; el.startHint?.classList.add('fade'); }

  const PIN_SPECS = [
    { id: 'npc_ada',    tag: 'Ms. Ada',       kind: 'quest',  yOff: 3.9 },
    { id: 'npc_sam',    tag: 'Sam',           kind: 'quest',  yOff: 3.5 },
    { id: 'npc_toma',   tag: 'Toma',          kind: 'quest',  yOff: 3.5 },
    { id: 'npc_parrot', tag: 'Pipi · Listen', kind: 'parrot', yOff: 4.3 },
  ];
  const worldPins = PIN_SPECS.map((spec) => {
    const item = interactables.find((x) => x.id === spec.id); if (!item || !el.questPinsLayer) return null;
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = `world-pin ${spec.kind}`;
    btn.innerHTML = `<span class="world-pin-inner"><span class="pin-disc"></span><span class="pin-tag">${spec.tag}</span></span>`;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (state.splashOpen || state.dialogueOpen || state.albumOpen || state.finaleModalOpen) return;
      if (spec.id === 'npc_parrot') handlePipiParrot(); else walkToAndInteract(item);
    });
    el.questPinsLayer.appendChild(btn);
    return { spec, item, btn, disc: btn.querySelector('.pin-disc'), lastState: '' };
  }).filter(Boolean);
  function getPinState(id) {
    if (id === 'npc_ada') return state.quests.teacher_bag === 'done' ? 'done' : state.suppliesFound >= 3 ? 'ready' : 'open';
    if (id === 'npc_sam') return state.quests.friend_hello === 'done' ? 'done' : 'open';
    if (id === 'npc_toma') return state.quests.command_window === 'done' ? 'done' : 'open';
    if (id === 'npc_parrot') return state.quests.listen_parrot === 'done' ? 'done' : 'parrot';
    return 'open';
  }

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
    const activeItems = interactables.filter((it) => !it.collected && it.handle.group.visible);
    const hits = raycaster.intersectObjects(activeItems.map((it) => it.handle.group), true);
    let picked = hits.length ? hits[0].object.userData.interactable : null;
    const hasGroundHit = raycaster.ray.intersectPlane(groundPlane, hitPt);
    if (!picked && hasGroundHit) {
      let bestD = 2.8;
      for (const it of activeItems) { const d = Math.hypot(hitPt.x - it.x, hitPt.z - it.z); if (d < bestD) { bestD = d; picked = it; } }
    }
    if (picked) {
      if (state.listen.active && (picked.type === 'discover' || picked.id === 'npc_parrot')) { interactWith(picked); return; }
      walkToAndInteract(picked); return;
    }
    if (hasGroundHit) {
      if (allQuestsDone() && !state.finaleTriggered && Math.hypot(hitPt.x - stageSpot[0], hitPt.z - stageSpot[1]) < 4.5) {
        walkToSpot(stageSpot[0], stageSpot[1] + 2.0, () => triggerFinale()); return;
      }
      walkToSpot(hitPt.x, hitPt.z);
    }
  });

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
    if (walkGoal && !uiBusy) {
      const dx = walkGoal.x - hp.x, dz = walkGoal.z - hp.z, d = Math.hypot(dx, dz);
      if (d < 0.85) { const cb = walkGoal.onArrive; stopWalkTarget(); cb?.(); }
      else {
        pc.steer(dx, dz);
        if (walkGoal.lastDist - d < 0.025 * dt * 60) { walkGoal.stallT += dt; if (walkGoal.stallT > 0.65) { const cb = walkGoal.onArrive; stopWalkTarget(); if (d < 5.5) cb?.(); } }
        else { walkGoal.stallT = 0; walkGoal.lastDist = d; }
      }
    }
    if (clickMark.visible) {
      if (!walkGoal) clickFade = Math.max(0, clickFade - dt * 1.4);
      clickMark.material.opacity = clickFade * 0.68;
      if (clickFade <= 0.01) clickMark.visible = false;
    }
    for (const it of interactables) {
      if (it.bounceT > 0) { it.bounceT = Math.max(0, it.bounceT - dt); it.handle.pivot.rotation.x = Math.sin(it.bounceT * Math.PI * 4) * it.bounceT * 0.22; }
      if (it.type === 'collectible') {
        const holder = it.handle.pivot.children[0]?.userData?.cardHolder;
        if (!it.collected && holder) { holder.rotation.z = Math.sin(time * 2.1 + it.x) * 0.13; holder.rotation.y = Math.sin(time * 1.0 + it.z) * 0.34; holder.position.y = 0.06 + Math.sin(time * 2.8 + it.x) * 0.07; }
        else if (it.collectAnim > 0 && it.collectAnim < 1) {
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
    if (allQuestsDone() && !state.finaleTriggered && !state.dialogueOpen && Math.hypot(hp.x - stageSpot[0], hp.z - stageSpot[1]) < 4.4) triggerFinale();

    const rect = H.renderer.domElement.getBoundingClientRect();
    let best = null, bestD = 7.4;
    if (!uiBusy && !state.listen.active) {
      for (const it of interactables) {
        if (it.collected || !it.handle.group.visible || (it.type !== 'npc' && it.type !== 'collectible')) continue;
        const d = Math.hypot(hp.x - it.x, hp.z - it.z); if (d < bestD) { bestD = d; best = it; }
      }
    }
    nearestPromptItem = best;
    if (best) {
      projV.set(best.x, best.type === 'npc' ? 4.0 : 2.1, best.z).project(H.camera);
      if (projV.z < 1 && Math.abs(projV.x) < 0.92 && Math.abs(projV.y) < 0.88) {
        el.floatingPrompt.style.left = `${rect.left + (projV.x * 0.5 + 0.5) * rect.width}px`;
        el.floatingPrompt.style.top = `${rect.top + (-projV.y * 0.5 + 0.5) * rect.height}px`;
        const img = best.id === 'npc_ada' ? 'ms_ada' : best.id === 'npc_sam' ? 'sam_friend' : best.id === 'npc_toma' ? 'toma_friend' : best.id === 'npc_parrot' ? 'parrot' : (WORDS[best.wordId]?.img || 'yellow_pencil');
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
        wp.btn.classList.toggle('done', st === 'done'); wp.btn.classList.toggle('ready', st === 'ready'); wp.btn.classList.toggle('parrot', st === 'parrot');
        wp.disc.innerHTML = st === 'done' ? svgIcon('ico-star', 'ico ico-sm') : st === 'parrot' ? stkImg('parrot') : st === 'ready' ? svgIcon('ico-check', 'ico ico-sm') : '!';
      }
      wp.btn.classList.add('visible');
    }
  });

  updateHUD();

  if (demo === 'binder') setTimeout(() => { state.discovered.add('yellow_pencil'); state.discovered.add('red_book'); state.discovered.add('chalkboard'); state.discovered.add('schoolhouse'); state.discovered.add('school_bus'); state.discovered.add('soccer_goal'); state.discovered.add('parrot'); updateHUD(); toggleAlbum(true); }, 650);
  else if (demo === 'listen') setTimeout(() => startListeningChallenge(), 850);
  else if (demo === 'finale') setTimeout(() => { state.quests.teacher_bag = 'done'; state.quests.friend_hello = 'done'; state.quests.command_window = 'done'; state.quests.listen_parrot = 'done'; state.suppliesFound = 3; state.discovered.add('yellow_pencil'); state.discovered.add('red_book'); state.discovered.add('blue_ruler'); state.discovered.add('parrot'); triggerFinale(); }, 750);

  window.__ceylingSchoolyard = { state, toggleAlbum, startListening: startListeningChallenge, triggerFinale };
}
