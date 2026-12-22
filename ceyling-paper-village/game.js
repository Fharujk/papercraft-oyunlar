// Ceyling: Milo's Paper Village v2 — Interactive English Discovery & Story Engine
// Tailored for MEB Elementary Grades 2-4 (ages 7-10): vocabulary, prepositions, polite patterns,
// audio-first Listen & Find challenge, smart bridge auto-routing, and zero fail states.

import * as THREE from 'three';
import { FeltPianoPlayer } from 'papercraft/lib/paper-music.js';

// ---- 1. English Discovery Dictionary (15 Words & Patterns with Cut-Paper SVG Icons) ----
export const WORDS = {
  red_apple:     { id: 'red_apple',     en: 'a red apple',     tr: 'kırmızı bir elma',    pattern: 'I see a red apple!',                   icon: 'ico-apple',  cat: 'Food' },
  warm_bread:    { id: 'warm_bread',    en: 'a warm bread',    tr: 'sıcak bir ekmek',     pattern: 'Can I have a warm bread, please?',     icon: 'ico-bread',  cat: 'Food' },
  picnic_basket: { id: 'picnic_basket', en: 'a picnic basket', tr: 'bir piknik sepeti',   pattern: 'Here is a picnic basket!',             icon: 'ico-basket', cat: 'Picnic' },
  blue_ball:     { id: 'blue_ball',     en: 'a blue ball',     tr: 'mavi bir top',        pattern: 'The blue ball is under the bridge!',   icon: 'ico-ball',   cat: 'Objects' },
  sleepy_cat:    { id: 'sleepy_cat',    en: 'a sleepy cat',    tr: 'uykulu bir kedi',     pattern: 'Hello, sleepy cat!',                   icon: 'ico-cat',    cat: 'Animals' },
  lulu_owl:      { id: 'lulu_owl',      en: 'a wise owl',      tr: 'bilge bir baykuş',    pattern: 'Listen carefully to the wise owl!',    icon: 'ico-owl',    cat: 'Animals' },
  white_duck:    { id: 'white_duck',    en: 'a white duck',    tr: 'beyaz bir ördek',     pattern: 'Look! A white duck is in the water.',  icon: 'ico-duck',   cat: 'Animals' },
  wooden_bridge: { id: 'wooden_bridge', en: 'a wooden bridge', tr: 'ahşap bir köprü',     pattern: 'Let us walk over the wooden bridge!',  icon: 'ico-bridge', cat: 'Places' },
  bakery:        { id: 'bakery',        en: 'a bakery',        tr: 'bir fırın',           pattern: 'The bakery smells so good!',           icon: 'ico-bakery', cat: 'Places' },
  yellow_house:  { id: 'yellow_house',  en: 'a yellow house',  tr: 'sarı bir ev',         pattern: 'That is a yellow house.',              icon: 'ico-house',  cat: 'Places' },
  stone_well:    { id: 'stone_well',    en: 'a stone well',    tr: 'taş bir kuyu',        pattern: 'There is a stone well next to the path.', icon: 'ico-well', cat: 'Places' },
  tall_tree:     { id: 'tall_tree',     en: 'a tall tree',     tr: 'uzun bir ağaç',       pattern: 'Apples grow behind the tall tree.',    icon: 'ico-tree',   cat: 'Nature' },
  flower_bush:   { id: 'flower_bush',   en: 'a flower bush',   tr: 'çiçekli bir çalı',    pattern: 'Butterflies love the flower bush!',    icon: 'ico-flower', cat: 'Nature' },
  blue_boat:     { id: 'blue_boat',     en: 'a blue boat',     tr: 'mavi bir kayık',      pattern: 'There is a blue boat on the river.',   icon: 'ico-boat',   cat: 'Objects' },
  wooden_bench:  { id: 'wooden_bench',  en: 'a wooden bench',  tr: 'ahşap bir bank',      pattern: 'I can sit on the wooden bench.',       icon: 'ico-bench',  cat: 'Objects' },
};

const WORD_LIST = Object.values(WORDS);

// Lulu's 3-Round Audio-First "Listen & Find" Challenge
const LISTEN_ROUNDS = [
  {
    targetId: 'yellow_house',
    speech: 'Listen! Can you tap the yellow house?',
    html: 'Can you tap the <strong>yellow house</strong>?',
    tr: 'Sarı eve dokunabilir misin?',
  },
  {
    targetId: 'blue_boat',
    speech: 'Listen! Find the blue boat on the water!',
    html: 'Find the <strong>blue boat</strong> on the water!',
    tr: 'Suyun üzerindeki mavi kayığı bul!',
  },
  {
    targetId: 'stone_well',
    speech: 'Listen! Tap the stone well next to the path!',
    html: 'Tap the <strong>stone well</strong> next to the path!',
    tr: 'Patikanın yanındaki taş kuyuya dokun!',
  },
];

// Gentle 4-bar spring storybook felt-piano score (F major, warm & unhurried)
const SPRING_SCORE = {
  bpm: 74,
  gain: 0.38,
  seed: 29,
  bars: [
    { beats: 4, chord: [53, 57, 60, 65], bass: [[0, 41], [2, 45]], melody: [[0.5, 69], [1.5, 72], [2.5, 74], [3.5, 72]] },
    { beats: 4, chord: [55, 60, 64, 67], bass: [[0, 48], [2, 43]], melody: [[0.5, 76], [2.0, 72], [3.0, 69]] },
    { beats: 4, chord: [50, 57, 60, 65], bass: [[0, 50], [2, 45]], melody: [[0.5, 69], [1.5, 70], [2.5, 69], [3.5, 65]] },
    { beats: 4, chord: [55, 58, 62, 67], bass: [[0, 46], [2, 48]], melody: [[0.5, 67], [2.0, 69], [3.0, 67]] },
  ],
};

function svgIcon(id, cls = 'ico') {
  return `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
}

// ---- 2. Main Game Controller ----
export function initVillageGame({
  H,
  miloHero,
  interactables,
  clickMark,
  picnicSpot,
  brookX,
  bridgeRoute,
  openVillage,
  unfoldPicnicFinale,
  isPicnicUnfolded,
  spawnConfetti,
}) {
  const STORAGE_KEY = 'ceyling_progress_v1';

  const state = {
    discovered: new Set(),
    hasBall: false,
    applesFound: 0,
    quests: {
      cat_ball: 'new',        // 'new' | 'active' | 'done'
      baker_bread: 'new',     // 'new' | 'done'
      gardener_apples: 'new', // 'new' | 'active' | 'done'
      listen_owl: 'new',      // 'new' | 'active' | 'done'
    },
    listen: {
      active: false,
      round: 0,
      showWords: false,
      showTr: false,
    },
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

  // Restore saved discovered words & Owl listening badge from localStorage
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')?.milo_village;
    if (saved) {
      if (Array.isArray(saved.discoveredIds)) {
        for (const id of saved.discoveredIds) {
          if (WORDS[id]) state.discovered.add(id);
        }
      }
      if (saved.owlDone) {
        state.quests.listen_owl = 'done';
      }
    }
  } catch { /* ignore storage errors in restricted contexts */ }

  // ---- Audio: Speech Synthesis + Felt-Piano Music ----
  const music = new FeltPianoPlayer(SPRING_SCORE);
  let preferredVoice = null;
  function pickEnglishVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;
    return (
      voices.find((v) => /en[-_]GB/i.test(v.lang) && /female|libby|sonia|serena|martha|samantha|google/i.test(v.name)) ||
      voices.find((v) => /en[-_]US/i.test(v.lang) && /samantha|aria|jenny|google/i.test(v.name)) ||
      voices.find((v) => /^en/i.test(v.lang)) ||
      null
    );
  }
  if ('speechSynthesis' in window) {
    preferredVoice = pickEnglishVoice();
    window.speechSynthesis.onvoiceschanged = () => { preferredVoice = pickEnglishVoice(); };
  }

  function speakEnglish(text) {
    if (!state.voiceEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const clean = text.replace(/<[^>]+>/g, '').replace(/[^\w\s.,!?'-]/g, '');
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = preferredVoice?.lang || 'en-US';
      if (preferredVoice) u.voice = preferredVoice;
      u.rate = 0.86;  // clear, gentle pace for 7-10 year old learners
      u.pitch = 1.06;
      u.volume = 0.95;
      window.speechSynthesis.speak(u);
    } catch { /* ignore speech errors in headless browsers */ }
  }

  function playChime(notes = [72, 76, 79, 84]) {
    try {
      music.unlock();
      if (!music.muted) music.chime(notes, { vel: 0.14, step: 0.075 });
    } catch { /* ignore audio errors */ }
  }

  // ---- DOM References ----
  const el = {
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
    finaleOverlay: document.getElementById('finale-overlay'),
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

  // ---- HUD & Checklist Rendering ----
  function allQuestsDone() {
    return (
      state.quests.cat_ball === 'done' &&
      state.quests.baker_bread === 'done' &&
      state.quests.gardener_apples === 'done'
    );
  }

  function updateHUD() {
    el.wordCount.textContent = `${state.discovered.size}/${WORD_LIST.length}`;

    // Update Picnic Checklist chips + Owl Listening chip
    el.chipBasket.classList.toggle('done', state.quests.cat_ball === 'done');
    el.chipBread.classList.toggle('done', state.quests.baker_bread === 'done');
    el.chipApples.classList.toggle('done', state.quests.gardener_apples === 'done');
    el.chipApples.querySelector('.chip-val').textContent =
      state.quests.gardener_apples === 'done' ? '3/3' : `${state.applesFound}/3`;

    const owlDone = state.quests.listen_owl === 'done';
    el.chipOwl.classList.toggle('done', owlDone);
    el.chipOwl.querySelector('.chip-val').textContent = owlDone
      ? '3/3'
      : state.listen.active
        ? `${state.listen.round}/3`
        : '0/3';

    // Contextual gentle quest guidance
    if (state.listen.active) {
      el.questHint.innerHTML = '<strong>Listen &amp; Find:</strong> Listen to Lulu the Owl and tap the matching place!';
      el.picnicActionBtn.hidden = true;
    } else if (state.finaleTriggered) {
      el.questHint.innerHTML = owlDone
        ? `<strong>Picnic time!</strong> Keep exploring to collect all ${WORD_LIST.length} words!`
        : '<strong>Picnic time!</strong> Visit <strong>Lulu the Owl</strong> for Listen &amp; Find!';
      el.picnicActionBtn.hidden = true;
    } else if (allQuestsDone()) {
      el.questHint.innerHTML = 'All picnic items ready! Go to the <strong>picnic clearing</strong>!';
      el.picnicActionBtn.hidden = false;
    } else if (state.quests.cat_ball !== 'done' && state.hasBall) {
      el.questHint.innerHTML = 'Bring the <strong>blue ball</strong> back to <strong>Pip the Cat</strong>!';
      el.picnicActionBtn.hidden = true;
    } else if (state.quests.gardener_apples !== 'done' && state.applesFound >= 3) {
      el.questHint.innerHTML = 'Bring the <strong>three red apples</strong> to <strong>Otto</strong>!';
      el.picnicActionBtn.hidden = true;
    } else if (state.quests.cat_ball === 'active') {
      el.questHint.innerHTML = 'Find Pip\'s <strong>blue ball</strong> <em>under</em> the bridge!';
      el.picnicActionBtn.hidden = true;
    } else if (state.quests.gardener_apples === 'active') {
      el.questHint.innerHTML = `Find <strong>three red apples</strong> (${state.applesFound}/3) in the orchard!`;
      el.picnicActionBtn.hidden = true;
    } else {
      el.questHint.innerHTML = 'Tap the paper pins &amp; objects to explore in <strong>English</strong>!';
      el.picnicActionBtn.hidden = true;
    }

    // Persist progress so Ceyling Paper Atlas & reloads keep earned stars, words, and Owl badge
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      const doneCount =
        (state.quests.cat_ball === 'done' ? 1 : 0) +
        (state.quests.baker_bread === 'done' ? 1 : 0) +
        (state.quests.gardener_apples === 'done' ? 1 : 0);
      const prev = data.milo_village || { stars: 0, words: 0, discoveredIds: [] };
      const mergedIds = Array.from(new Set([...(prev.discoveredIds || []), ...state.discovered]));
      data.milo_village = {
        stars: Math.max(prev.stars || 0, state.finaleTriggered ? 3 : doneCount),
        words: Math.max(prev.words || 0, mergedIds.length),
        discoveredIds: mergedIds,
        owlDone: Boolean(prev.owlDone || state.quests.listen_owl === 'done'),
        finale: Boolean(prev.finale || state.finaleTriggered),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch { /* ignore storage errors in restricted contexts */ }
  }

  // ---- Word Discovery Card ----
  let wordTimer = null;
  let currentWord = null;

  function showWordCard(wordId, { customLine = null, speak = true } = {}) {
    const w = WORDS[wordId];
    if (!w) return;
    const isNew = !state.discovered.has(wordId);
    state.discovered.add(wordId);
    currentWord = w;

    el.wordEmoji.innerHTML = svgIcon(w.icon, 'ico ico-xl');
    el.wordEn.innerHTML = `${w.en}${isNew ? ' <span class="new-badge">NEW!</span>' : ''}`;
    el.wordPattern.textContent = customLine || w.pattern;
    el.wordTr.textContent = w.tr;
    el.wordTr.hidden = true;
    el.wordCard.classList.add('open');

    if (speak) speakEnglish(customLine || w.en);
    if (isNew) playChime([72, 76, 81]);
    updateHUD();

    clearTimeout(wordTimer);
    wordTimer = setTimeout(() => {
      if (!state.dialogueOpen) el.wordCard.classList.remove('open');
    }, 6200);
  }

  el.wordTrBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    el.wordTr.hidden = !el.wordTr.hidden;
  });
  el.wordSpeakBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (currentWord) speakEnglish(`${currentWord.en}. ${currentWord.pattern}`);
  });
  el.wordCloseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    el.wordCard.classList.remove('open');
  });

  // ---- Storybook NPC Dialogue Sheet ----
  let currentDlgSpeech = '';

  function openDialogue({
    avatarIcon,
    name,
    html,
    speech,
    tr,
    choices = [],
    buttonLabel = 'Got it!',
    buttonStyle = 'primary',
    secondaryButton = null,
    onClose = null,
  }) {
    state.dialogueOpen = true;
    stopWalkTarget();
    el.wordCard.classList.remove('open');

    el.dlgAvatar.innerHTML = svgIcon(avatarIcon, 'ico ico-lg');
    el.dlgName.textContent = name;
    el.dlgText.innerHTML = html;
    el.dlgTr.textContent = tr;
    el.dlgTr.hidden = true;
    currentDlgSpeech = speech;

    el.dlgChoices.innerHTML = '';
    el.dlgActions.innerHTML = '';

    if (choices.length) {
      choices.forEach((ch) => {
        const btn = document.createElement('button');
        btn.className = 'paper-choice';
        btn.innerHTML =
          `<span class="choice-icon">${svgIcon(ch.icon, 'ico ico-md')}</span>` +
          `<span class="choice-text">${ch.label}</span>` +
          `<span class="choice-say" title="Listen">${svgIcon('ico-speaker', 'ico ico-sm')}</span>`;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (e.target.closest('.choice-say')) {
            speakEnglish(ch.speak || ch.label);
            return;
          }
          ch.onPick(btn);
        });
        el.dlgChoices.appendChild(btn);
      });
    } else {
      if (secondaryButton) {
        const sec = document.createElement('button');
        sec.className = 'paper-btn';
        sec.textContent = secondaryButton.label;
        sec.addEventListener('click', (e) => {
          e.stopPropagation();
          closeDialogue();
          secondaryButton.onClick?.();
        });
        el.dlgActions.appendChild(sec);
      }
      const ok = document.createElement('button');
      ok.className = `paper-btn ${buttonStyle}`;
      ok.textContent = buttonLabel;
      ok.addEventListener('click', (e) => {
        e.stopPropagation();
        closeDialogue();
        onClose?.();
      });
      el.dlgActions.appendChild(ok);
    }

    el.dialogue.classList.add('open');
    speakEnglish(speech);
  }

  function closeDialogue() {
    state.dialogueOpen = false;
    el.dialogue.classList.remove('open');
  }

  el.dlgTrBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    el.dlgTr.hidden = !el.dlgTr.hidden;
  });
  el.dlgSpeakBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (currentDlgSpeech) speakEnglish(currentDlgSpeech);
  });

  // ---- Lulu the Owl: 3-Round Audio-First "Listen & Find" Challenge ----
  function renderListenBanner({ speak = true } = {}) {
    const r = LISTEN_ROUNDS[state.listen.round];
    if (!r) return;
    el.listenRound.textContent = `${state.listen.round + 1} / ${LISTEN_ROUNDS.length}`;
    el.listenPrompt.innerHTML = state.listen.showWords
      ? r.html
      : 'Listen carefully and tap the right place in the village!';
    el.listenTr.textContent = r.tr;
    el.listenTr.hidden = !state.listen.showTr;
    el.listenWordsBtn.classList.toggle('active', state.listen.showWords);
    el.listenTrBtn.classList.toggle('active', state.listen.showTr);
    el.listenBanner.classList.add('open');
    if (speak) speakEnglish(r.speech);
  }

  function startListeningChallenge() {
    closeDialogue();
    el.wordCard.classList.remove('open');
    state.listen.active = true;
    state.listen.round = 0;
    state.listen.showWords = false;
    state.listen.showTr = false;
    if (state.quests.listen_owl !== 'done') state.quests.listen_owl = 'active';
    playChime([69, 74, 78]);
    updateHUD();
    renderListenBanner({ speak: true });
  }

  function stopListeningChallenge() {
    state.listen.active = false;
    el.listenBanner.classList.remove('open');
    if (state.quests.listen_owl === 'active') state.quests.listen_owl = 'new';
    updateHUD();
  }

  function handleListenHit(item) {
    const r = LISTEN_ROUNDS[state.listen.round];
    if (!r || item.id !== r.targetId) return false;

    bouncePiece(item);
    spawnConfetti(item.x, item.z, 22);
    playChime([72, 76, 79, 84]);
    showWordCard(item.wordId, {
      customLine: `Great listening! You found ${WORDS[item.wordId].en}!`,
      speak: false,
    });

    state.listen.round += 1;
    state.listen.showWords = false;
    state.listen.showTr = false;

    if (state.listen.round >= LISTEN_ROUNDS.length) {
      state.listen.active = false;
      state.quests.listen_owl = 'done';
      el.listenBanner.classList.remove('open');
      const lulu = interactables.find((x) => x.id === 'npc_lulu');
      if (lulu) spawnConfetti(lulu.x, lulu.z, 28);
      updateHUD();
      setTimeout(() => {
        openDialogue({
          avatarIcon: 'ico-owl',
          name: 'Lulu the Owl',
          html: 'Hoo-hoo! Amazing ears!<br>You found the <strong>yellow house</strong>, the <strong>blue boat</strong>, and the <strong>stone well</strong>! You earned the <strong>Golden Owl Badge</strong>!',
          speech: 'Hoo-hoo! Amazing ears! You found all three places! You earned the Golden Owl Badge!',
          tr: 'Hu-hu! Harika kulaklar! Sarı evi, mavi kayığı ve taş kuyuyu buldun! Altın Baykuş Rozetini kazandın!',
          buttonLabel: 'Yay! Thank you, Lulu!',
          buttonStyle: 'teal',
        });
      }, 650);
    } else {
      updateHUD();
      const next = LISTEN_ROUNDS[state.listen.round];
      speakEnglish(`Great job! Next one! ${next.speech}`);
      setTimeout(() => {
        if (state.listen.active) renderListenBanner({ speak: false });
      }, 750);
    }
    return true;
  }

  el.listenReplayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const r = LISTEN_ROUNDS[state.listen.round];
    if (r) speakEnglish(r.speech);
  });
  el.listenWordsBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    state.listen.showWords = !state.listen.showWords;
    renderListenBanner({ speak: false });
  });
  el.listenTrBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    state.listen.showTr = !state.listen.showTr;
    renderListenBanner({ speak: false });
  });
  el.listenStopBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    stopListeningChallenge();
  });

  el.chipOwl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (state.listen.active) {
      const r = LISTEN_ROUNDS[state.listen.round];
      if (r) speakEnglish(r.speech);
      return;
    }
    const lulu = interactables.find((x) => x.id === 'npc_lulu');
    if (lulu) handleLuluOwl(lulu);
  });

  // ---- Sticker Album Sheet (paper-ui.md Section 3: blind prints for unfound words) ----
  function renderAlbum() {
    el.albumProgress.textContent = `${state.discovered.size} of ${WORD_LIST.length} stickers collected`;
    el.albumGrid.innerHTML = '';
    for (const w of WORD_LIST) {
      const found = state.discovered.has(w.id);
      const card = document.createElement('button');
      card.className = `sticker-cell ${found ? 'found' : 'blind'}`;
      card.innerHTML = found
        ? `<div class="st-icon">${svgIcon(w.icon, 'ico ico-xl')}</div>` +
          `<div class="st-en">${w.en}</div>` +
          `<div class="st-tr">${w.tr}</div>` +
          `<div class="st-say">${svgIcon('ico-speaker', 'ico ico-sm')} Listen</div>`
        : `<div class="st-icon">${svgIcon(w.icon, 'ico ico-xl')}</div>` +
          `<div class="st-en">? ? ?</div>` +
          `<div class="st-tr">${w.cat}</div>`;
      if (found) {
        card.addEventListener('click', () => speakEnglish(`${w.en}. ${w.pattern}`));
      }
      el.albumGrid.appendChild(card);
    }
  }

  function toggleAlbum(open) {
    state.albumOpen = open ?? !state.albumOpen;
    if (state.albumOpen) {
      stopWalkTarget();
      renderAlbum();
      el.albumOverlay.classList.add('open');
    } else {
      el.albumOverlay.classList.remove('open');
    }
  }

  el.btnAlbum.addEventListener('click', (e) => { e.stopPropagation(); toggleAlbum(true); });
  el.albumClose.addEventListener('click', (e) => { e.stopPropagation(); toggleAlbum(false); });
  el.albumOverlay.addEventListener('click', (e) => { if (e.target === el.albumOverlay) toggleAlbum(false); });

  // ---- Top-Right Controls: Voice, Music, Fold Book ----
  el.btnVoice.addEventListener('click', (e) => {
    e.stopPropagation();
    state.voiceEnabled = !state.voiceEnabled;
    el.btnVoice.classList.toggle('muted', !state.voiceEnabled);
    el.icoVoiceUse.innerHTML = `<use href="#${state.voiceEnabled ? 'ico-speaker' : 'ico-speaker-off'}"/>`;
    el.labelVoice.textContent = state.voiceEnabled ? 'Voice' : 'Muted';
    if (!state.voiceEnabled && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  });

  el.btnMusic.addEventListener('click', (e) => {
    e.stopPropagation();
    state.musicEnabled = !state.musicEnabled;
    el.btnMusic.classList.toggle('active', state.musicEnabled);
    el.labelMusic.textContent = state.musicEnabled ? 'Music On' : 'Music';
    if (state.musicEnabled) {
      music.unlock();
      music.setMuted(false);
      if (!state.musicStarted) {
        state.musicStarted = true;
        music.start();
      }
    } else {
      music.setMuted(true);
    }
  });

  el.btnFold.addEventListener('click', (e) => {
    e.stopPropagation();
    state.bookOpen = !state.bookOpen;
    openVillage(state.bookOpen, isPicnicUnfolded());
    el.labelFold.textContent = state.bookOpen ? 'Fold' : 'Open';
  });

  // ---- Grand Finale: Unfold Pop-Up Picnic! ----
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
      const items = [
        ['ico-ball',   '<strong>under</strong> the bridge — <em>a blue ball</em>'],
        ['ico-bread',  '<strong>Can I have</strong> a warm bread, <strong>please</strong>?'],
        ['ico-apple',  '<strong>three red apples</strong> — <em>behind the trees</em>'],
        ['ico-basket', '<strong>Here you are! Thank you!</strong>'],
      ];
      if (state.quests.listen_owl === 'done') {
        items.push(['ico-owl', '<strong>Listen &amp; Find Champion!</strong> (3/3 Owl Badge)']);
      }
      el.finaleWords.innerHTML = items
        .map(([ic, line]) => `<li>${svgIcon(ic, 'ico ico-md')}<span>${line}</span></li>`)
        .join('');
      state.finaleModalOpen = true;
      el.finaleOverlay.classList.add('open');
    }, 1500);
  }

  el.finaleExplore.addEventListener('click', (e) => {
    e.stopPropagation();
    state.finaleModalOpen = false;
    el.finaleOverlay.classList.remove('open');
  });
  el.finaleReplay.addEventListener('click', (e) => {
    e.stopPropagation();
    location.reload();
  });

  el.picnicActionBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    walkToSpot(picnicSpot[0] + 1.8, picnicSpot[1] + 2.6, () => triggerPicnicFinale());
  });

  // ---- Quest & Object Interaction Logic ----
  function bouncePiece(item) {
    item.bounceT = 0.65;
    H.recordFlap?.({ size: 0.3, up: true, pan: 0, distance: 1 });
  }

  function checkAutoFinaleReady() {
    if (allQuestsDone() && !state.finaleTriggered) {
      updateHUD();
    }
  }

  function handlePipCat(item) {
    state.discovered.add('sleepy_cat');
    updateHUD();

    if (state.quests.cat_ball === 'done') {
      openDialogue({
        avatarIcon: 'ico-cat',
        name: 'Pip the Cat',
        html: 'Purr... Thank you for my <strong>blue ball</strong>! Enjoy the <strong>picnic basket</strong>!',
        speech: 'Purr! Thank you for my blue ball! Enjoy the picnic basket!',
        tr: 'Mırrr... Mavi topum için teşekkürler! Piknik sepetinin tadını çıkar!',
      });
      return;
    }

    if (state.hasBall) {
      state.quests.cat_ball = 'done';
      state.discovered.add('picnic_basket');
      spawnConfetti(item.x, item.z, 22);
      playChime([72, 76, 79, 84]);
      updateHUD();
      openDialogue({
        avatarIcon: 'ico-cat',
        name: 'Pip the Cat',
        html: 'Meow! You found my <strong>blue ball</strong>! <strong>Thank you!</strong><br>Here is a <strong>picnic basket</strong> for you!',
        speech: 'Meow! You found my blue ball! Thank you! Here is a picnic basket for you!',
        tr: 'Miyav! Mavi topumu buldun! Teşekkür ederim! İşte senin için bir piknik sepeti!',
        buttonLabel: 'Thank you, Pip!',
        onClose: checkAutoFinaleReady,
      });
      return;
    }

    state.quests.cat_ball = 'active';
    updateHUD();
    openDialogue({
      avatarIcon: 'ico-cat',
      name: 'Pip the Cat',
      html: 'Meow! Hello! Can you help me?<br>My <strong>blue ball</strong> is <span class="hl-prep">under</span> the <strong>bridge</strong>!',
      speech: 'Meow! Hello! Can you help me? My blue ball is under the bridge!',
      tr: 'Miyav! Merhaba! Bana yardım edebilir misin? Mavi topum köprünün altında!',
      buttonLabel: "Let's look under the bridge!",
    });
  }

  function handleBellaBaker(item) {
    state.discovered.add('bakery');
    updateHUD();

    if (state.quests.baker_bread === 'done') {
      openDialogue({
        avatarIcon: 'ico-baker',
        name: 'Bella the Baker',
        html: 'Enjoy your <strong>warm bread</strong> at the picnic!',
        speech: 'Enjoy your warm bread at the picnic!',
        tr: 'Piknikte sıcak ekmeğinin tadını çıkar!',
      });
      return;
    }

    openDialogue({
      avatarIcon: 'ico-baker',
      name: 'Bella the Baker',
      html: 'Hello! Welcome to my <strong>bakery</strong>!<br>What do you need for the picnic? Tap the right card:',
      speech: 'Hello! Welcome to my bakery! What do you need for the picnic?',
      tr: 'Merhaba! Fırınıma hoş geldin! Piknik için neye ihtiyacın var? Doğru kartı seç:',
      choices: [
        {
          icon: 'ico-bread',
          label: '"Can I have a <strong>warm bread</strong>, please?"',
          speak: 'Can I have a warm bread, please?',
          onPick: () => {
            state.quests.baker_bread = 'done';
            state.discovered.add('warm_bread');
            spawnConfetti(item.x, item.z, 22);
            playChime([72, 76, 79, 84]);
            updateHUD();
            openDialogue({
              avatarIcon: 'ico-baker',
              name: 'Bella the Baker',
              html: '<strong>Here you are!</strong> One <strong>warm bread</strong> for your picnic!',
              speech: 'Here you are! One warm bread for your picnic!',
              tr: 'Buyur! Pikniğin için bir sıcak ekmek!',
              buttonLabel: 'Thank you, Bella!',
              onClose: checkAutoFinaleReady,
            });
          },
        },
        {
          icon: 'ico-hat',
          label: '"Can I have a <strong>yellow hat</strong>, please?"',
          speak: 'Can I have a yellow hat, please?',
          onPick: (btn) => {
            btn.classList.add('wiggle');
            setTimeout(() => btn.classList.remove('wiggle'), 500);
            el.dlgText.innerHTML = 'Haha! You can\'t eat a <strong>yellow hat</strong>!<br>Try again — what smells yummy in the <strong>bakery</strong>?';
            el.dlgTr.textContent = 'Haha! Sarı bir şapkayı yiyemezsin! Tekrar dene — fırında ne mis gibi kokuyor?';
            currentDlgSpeech = 'Haha! You cannot eat a yellow hat! Try again!';
            speakEnglish(currentDlgSpeech);
          },
        },
        {
          icon: 'ico-boot',
          label: '"Can I have a <strong>brown boot</strong>, please?"',
          speak: 'Can I have a brown boot, please?',
          onPick: (btn) => {
            btn.classList.add('wiggle');
            setTimeout(() => btn.classList.remove('wiggle'), 500);
            el.dlgText.innerHTML = 'Oops! That is a <strong>brown boot</strong>!<br>Try again — ask politely for food!';
            el.dlgTr.textContent = 'Ops! O kahverengi bir bot! Tekrar dene — kibar bir şekilde yiyecek iste!';
            currentDlgSpeech = 'Oops! That is a brown boot! Try again!';
            speakEnglish(currentDlgSpeech);
          },
        },
      ],
    });
  }

  function handleOttoGardener(item) {
    state.discovered.add('tall_tree');
    updateHUD();

    if (state.quests.gardener_apples === 'done') {
      openDialogue({
        avatarIcon: 'ico-gardener',
        name: 'Otto the Gardener',
        html: 'Those <strong>three red apples</strong> are super sweet! Have a fun picnic!',
        speech: 'Those three red apples are super sweet! Have a fun picnic!',
        tr: 'O üç kırmızı elma çok tatlı! İyi piknikler!',
      });
      return;
    }

    if (state.applesFound >= 3) {
      state.quests.gardener_apples = 'done';
      state.discovered.add('red_apple');
      spawnConfetti(item.x, item.z, 22);
      playChime([72, 76, 79, 84]);
      updateHUD();
      openDialogue({
        avatarIcon: 'ico-gardener',
        name: 'Otto the Gardener',
        html: 'Great job! <strong>One, two, three red apples!</strong><br>Take them to the picnic!',
        speech: 'Great job! One, two, three red apples! Take them to the picnic!',
        tr: 'Harika iş! Bir, iki, üç kırmızı elma! Onları pikniğe götür!',
        buttonLabel: 'Thank you, Otto!',
        onClose: checkAutoFinaleReady,
      });
      return;
    }

    state.quests.gardener_apples = 'active';
    updateHUD();
    const left = 3 - state.applesFound;
    openDialogue({
      avatarIcon: 'ico-gardener',
      name: 'Otto the Gardener',
      html: `Hello, friend! Look <span class="hl-prep">behind</span> the orchard trees!<br>Can you find <strong>${left === 3 ? 'three' : left} red apple${left > 1 ? 's' : ''}</strong>?`,
      speech: `Hello, friend! Look behind the orchard trees! Can you find ${left === 3 ? 'three' : left} red ${left > 1 ? 'apples' : 'apple'}?`,
      tr: 'Merhaba arkadaşım! Meyve ağaçlarının arkasına bak! Üç kırmızı elma bulabilir misin?',
      buttonLabel: 'I will find them!',
    });
  }

  function handleLuluOwl(item) {
    state.discovered.add('lulu_owl');
    updateHUD();

    const alreadyWon = state.quests.listen_owl === 'done';
    openDialogue({
      avatarIcon: 'ico-owl',
      name: 'Lulu the Owl',
      html: alreadyWon
        ? 'Hoo-hoo! You already earned my <strong>Golden Owl Badge</strong>!<br>Want to play <strong>Listen &amp; Find</strong> again?'
        : 'Hoo-hoo! Hello! I am <strong>Lulu the Wise Owl</strong>.<br>Let\'s play <strong>Listen &amp; Find</strong>! Listen to my English clue and tap the right place in the village!',
      speech: alreadyWon
        ? 'Hoo-hoo! Want to play Listen and Find again?'
        : 'Hoo-hoo! Hello! Let us play Listen and Find! Listen to my clue and tap the right place!',
      tr: alreadyWon
        ? 'Hu-hu! Altın Baykuş Rozetini zaten kazandın! Dinle ve Bul oyununu tekrar oynamak ister misin?'
        : 'Hu-hu! Merhaba! Ben Bilge Baykuş Lulu. Dinle ve Bul oynayalım! İngilizce ipucumu dinle ve köydeki doğru yere dokun!',
      buttonLabel: alreadyWon ? 'Play Again!' : 'Start Listening!',
      buttonStyle: 'teal',
      secondaryButton: { label: 'Maybe Later' },
      onClose: () => startListeningChallenge(),
    });
  }

  function collectItem(item) {
    if (item.collected) return;
    item.collected = true;
    item.collectAnim = 0.001; // starts hop-and-fly animation
    spawnConfetti(item.x, item.z, 14);
    playChime([76, 79, 84]);

    if (item.id === 'item_ball') {
      state.hasBall = true;
      showWordCard('blue_ball', { customLine: 'You found the blue ball under the bridge!' });
      updateHUD();
    } else if (item.id.startsWith('item_apple_')) {
      state.applesFound += 1;
      const countWords = ['One red apple!', 'Two red apples!', 'Three red apples! Bring them to Otto!'];
      showWordCard('red_apple', { customLine: countWords[Math.min(2, state.applesFound - 1)] });
      updateHUD();
    }
  }

  function interactWith(item) {
    if (!item || item.collected) return;
    dismissStartHint();

    // If Lulu's Listen & Find is active, check target match first!
    if (state.listen.active) {
      if (handleListenHit(item)) return;
      if (item.id === 'npc_lulu') {
        const r = LISTEN_ROUNDS[state.listen.round];
        if (r) speakEnglish(r.speech);
        bouncePiece(item);
        return;
      }
      if (item.type === 'discover') {
        bouncePiece(item);
        const w = WORDS[item.wordId];
        const r = LISTEN_ROUNDS[state.listen.round];
        showWordCard(item.wordId, {
          customLine: `That is ${w.en}! Keep listening for Lulu's clue!`,
          speak: false,
        });
        if (r) speakEnglish(`Ooh, that is ${w.en}! Try again! ${r.speech}`);
        return;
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
    if (item.type === 'collectible') {
      collectItem(item);
      return;
    }
    // Free discovery!
    showWordCard(item.wordId);
  }

  // ---- Smart Bridge Auto-Routing + Tap-to-Walk ----
  let walkQueue = []; // array of { x, z, onArrive, lastDist, stallT, isWaypoint }
  let clickFade = 0;

  function stopWalkTarget() {
    walkQueue = [];
    window.__papercraft?.steer(null);
  }

  function walkToSpot(x, z, onArrive = null) {
    const cx = THREE.MathUtils.clamp(x, H.walkArea.x0 + 0.5, H.walkArea.x1 - 0.5);
    const cz = THREE.MathUtils.clamp(z, H.walkArea.z0 + 0.5, H.walkArea.z1 - 0.5);
    const hp = window.__papercraft?.heroPos;
    const queue = [];

    // Check if Milo and target are on opposite banks of the brook -> auto-route across the wooden bridge!
    if (hp && typeof brookX === 'function' && bridgeRoute) {
      const heroSide = hp.x - brookX(hp.z);
      const goalSide = cx - brookX(cz);
      if (Math.abs(heroSide) > 1.25 && Math.abs(goalSide) > 1.25 && heroSide * goalSide < 0) {
        const eastSide = bridgeRoute.east[0] - brookX(bridgeRoute.east[1]);
        const hops = heroSide * eastSide > 0
          ? [bridgeRoute.east, bridgeRoute.mid, bridgeRoute.west]
          : [bridgeRoute.west, bridgeRoute.mid, bridgeRoute.east];
        for (const [wx, wz] of hops) {
          queue.push({ x: wx, z: wz, onArrive: null, lastDist: Infinity, stallT: 0, isWaypoint: true });
        }
      }
    }

    queue.push({ x: cx, z: cz, onArrive, lastDist: Infinity, stallT: 0, isWaypoint: false });
    walkQueue = queue;

    clickMark.position.set(cx, 0.04, cz);
    clickMark.rotation.z = ((cx * 13 + cz * 7) % 6.28);
    clickMark.visible = true;
    clickFade = 1.0;
    dismissStartHint();
  }

  function walkToAndInteract(item) {
    if (!item || item.collected) return;
    const hp = window.__papercraft?.heroPos;
    if (!hp) {
      interactWith(item);
      return;
    }
    const distToHero = Math.hypot(hp.x - item.x, hp.z - item.z);
    if (distToHero <= item.radius) {
      interactWith(item);
      return;
    }
    const ang = Math.atan2(hp.z - item.z, hp.x - item.x);
    const approach = Math.min(item.radius * 0.52, 2.4);
    walkToSpot(item.x + Math.cos(ang) * approach, item.z + Math.sin(ang) * approach, () => {
      interactWith(item);
    });
  }

  function dismissStartHint() {
    if (!state.hintVisible) return;
    state.hintVisible = false;
    el.startHint?.classList.add('fade');
  }

  // ---- Floating World Quest Pins (Atlas-matched cut-paper pins over NPCs) ----
  const QUEST_PIN_SPECS = [
    { id: 'npc_pip',   tag: 'Pip',           kind: 'quest', yOff: 3.4 },
    { id: 'npc_bella', tag: 'Bella',         kind: 'quest', yOff: 3.9 },
    { id: 'npc_otto',  tag: 'Otto',          kind: 'quest', yOff: 3.9 },
    { id: 'npc_lulu',  tag: 'Lulu · Listen', kind: 'owl',   yOff: 4.3 },
  ];

  const worldPins = QUEST_PIN_SPECS.map((spec) => {
    const item = interactables.find((x) => x.id === spec.id);
    if (!item || !el.questPinsLayer) return null;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `world-pin ${spec.kind}`;
    btn.setAttribute('aria-label', item.label);
    btn.innerHTML =
      `<span class="world-pin-inner">` +
      `<span class="pin-disc"></span>` +
      `<span class="pin-tag">${spec.tag}</span>` +
      `</span>`;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (state.dialogueOpen || state.albumOpen || state.finaleModalOpen) return;
      if (spec.id === 'npc_lulu') {
        handleLuluOwl(item);
      } else {
        walkToAndInteract(item);
      }
    });
    el.questPinsLayer.appendChild(btn);
    return {
      spec,
      item,
      btn,
      disc: btn.querySelector('.pin-disc'),
      lastState: '',
    };
  }).filter(Boolean);

  function getPinState(id) {
    if (id === 'npc_pip') {
      if (state.quests.cat_ball === 'done') return 'done';
      if (state.hasBall) return 'ready';
      return 'open';
    }
    if (id === 'npc_bella') {
      return state.quests.baker_bread === 'done' ? 'done' : 'open';
    }
    if (id === 'npc_otto') {
      if (state.quests.gardener_apples === 'done') return 'done';
      if (state.applesFound >= 3) return 'ready';
      return 'open';
    }
    if (id === 'npc_lulu') {
      return state.quests.listen_owl === 'done' ? 'done' : 'owl';
    }
    return 'open';
  }

  // Cancel tap-to-walk on manual keyboard movement
  window.addEventListener('keydown', (e) => {
    if (/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(e.code)) {
      stopWalkTarget();
      dismissStartHint();
    }
    if (e.code === 'Escape') {
      if (state.albumOpen) toggleAlbum(false);
      else if (state.dialogueOpen) closeDialogue();
      else if (state.finaleModalOpen) {
        state.finaleModalOpen = false;
        el.finaleOverlay.classList.remove('open');
      }
    }
  });

  // Pointer click / tap handling (cooperates with harness.js camera drag)
  const raycaster = new THREE.Raycaster();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const ndc = new THREE.Vector2();
  const hitPt = new THREE.Vector3();
  let pointerStart = null;

  H.renderer.domElement.addEventListener('pointerdown', (e) => {
    pointerStart = { x: e.clientX, y: e.clientY };
  });

  H.renderer.domElement.addEventListener('pointerup', (e) => {
    if (!pointerStart) return;
    const distPx = Math.hypot(e.clientX - pointerStart.x, e.clientY - pointerStart.y);
    pointerStart = null;
    if (distPx > 10) return; // was a camera drag (slightly forgiving for tablets)
    if (state.dialogueOpen || state.albumOpen || state.finaleModalOpen) return;

    const rect = H.renderer.domElement.getBoundingClientRect();
    ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, H.camera);

    // 1. Check direct ray hit on any visible interactable piece
    const activeItems = interactables.filter((it) => !it.collected && it.handle.group.visible && (it.id !== 'finale_basket' || isPicnicUnfolded()));
    const groups = activeItems.map((it) => it.handle.group);
    const hits = raycaster.intersectObjects(groups, true);

    let picked = null;
    if (hits.length) {
      picked = hits[0].object.userData.interactable || null;
    }

    // 2. Also intersect the ground plane
    const hasGroundHit = raycaster.ray.intersectPlane(groundPlane, hitPt);

    // Forgiving touch hit radius around nearby interactables for young children on tablets
    if (!picked && hasGroundHit) {
      let bestD = 2.8;
      for (const it of activeItems) {
        const d = Math.hypot(hitPt.x - it.x, hitPt.z - it.z);
        if (d < bestD) { bestD = d; picked = it; }
      }
    }

    if (picked) {
      // During Lulu's Listen & Find, allow instant tap response on discovery landmarks from anywhere!
      if (state.listen.active && (picked.type === 'discover' || picked.id === 'npc_lulu')) {
        interactWith(picked);
        return;
      }
      walkToAndInteract(picked);
      return;
    }

    if (hasGroundHit) {
      // Check if clicking the picnic clearing when ready for finale!
      if (allQuestsDone() && !state.finaleTriggered && Math.hypot(hitPt.x - picnicSpot[0], hitPt.z - picnicSpot[1]) < 4.5) {
        walkToSpot(picnicSpot[0] + 1.5, picnicSpot[1] + 2.2, () => triggerPicnicFinale());
        return;
      }
      walkToSpot(hitPt.x, hitPt.z);
    }
  });

  // ---- Per-Frame Update on Harness Clock ----
  const projV = new THREE.Vector3();
  let nearestPromptItem = null;

  el.floatingPrompt.addEventListener('click', (e) => {
    e.stopPropagation();
    if (nearestPromptItem) interactWith(nearestPromptItem);
  });

  H.onStep((time, dt) => {
    const pc = window.__papercraft;
    if (!pc) return;
    const hp = pc.heroPos;

    // 1. Tap-to-walk & Smart Bridge Waypoint Steering
    if (walkQueue.length && !state.dialogueOpen && !state.albumOpen && !state.finaleModalOpen) {
      const goal = walkQueue[0];
      const dx = goal.x - hp.x;
      const dz = goal.z - hp.z;
      const d = Math.hypot(dx, dz);
      const arriveDist = goal.isWaypoint ? 1.45 : 0.85;

      if (d < arriveDist) {
        walkQueue.shift();
        if (!walkQueue.length) {
          const cb = goal.onArrive;
          stopWalkTarget();
          cb?.();
        }
      } else {
        pc.steer(dx, dz);
        if (goal.lastDist - d < 0.025 * dt * 60) {
          goal.stallT += dt;
          if (goal.stallT > (goal.isWaypoint ? 0.55 : 0.65)) {
            if (goal.isWaypoint) {
              walkQueue.shift();
            } else {
              const cb = goal.onArrive;
              stopWalkTarget();
              if (d < 5.5) cb?.();
            }
          }
        } else {
          goal.stallT = 0;
          goal.lastDist = d;
        }
      }
    }

    // 2. Ground click mark fade
    if (clickMark.visible) {
      if (!walkQueue.length) clickFade = Math.max(0, clickFade - dt * 1.4);
      clickMark.material.opacity = clickFade * 0.68;
      if (clickFade <= 0.01) clickMark.visible = false;
    }

    // 3. Collectibles gentle idle rock + collect fly-to-Milo animation
    for (const it of interactables) {
      if (it.bounceT > 0) {
        it.bounceT = Math.max(0, it.bounceT - dt);
        const s = Math.sin(it.bounceT * Math.PI * 4) * it.bounceT * 0.22;
        it.handle.pivot.rotation.x = s;
      }

      if (it.type === 'collectible') {
        const holder = it.handle.pivot.children[0]?.userData?.cardHolder;
        if (!it.collected && holder) {
          holder.rotation.z = Math.sin(time * 2.1 + it.x) * 0.13;
          holder.rotation.y = Math.sin(time * 1.0 + it.z) * 0.34;
          holder.position.y = 0.06 + Math.sin(time * 2.8 + it.x) * 0.07;
        } else if (it.collectAnim > 0 && it.collectAnim < 1) {
          it.collectAnim = Math.min(1, it.collectAnim + dt / 0.68);
          const u = it.collectAnim;
          const g = it.handle.group;
          if (u < 0.3) {
            const h = Math.sin((u / 0.3) * Math.PI) * 1.1;
            g.position.y = h;
          } else {
            const k = (u - 0.3) / 0.7;
            const e = k * k * (3 - 2 * k);
            g.position.x = THREE.MathUtils.lerp(it.x, hp.x, e);
            g.position.z = THREE.MathUtils.lerp(it.z, hp.z, e);
            g.position.y = THREE.MathUtils.lerp(0.8, hp.y + 3.2, e) + Math.sin(k * Math.PI) * 1.4;
            g.rotation.y += dt * 12;
            const sc = Math.max(0.01, 1 - Math.pow(k, 2.2));
            g.scale.setScalar(sc);
          }
          if (u >= 1) g.visible = false;
        }
      }
    }

    // 4. Auto-trigger finale if Milo walks into the picnic clearing when all 3 quests are done!
    if (allQuestsDone() && !state.finaleTriggered && !state.dialogueOpen) {
      if (Math.hypot(hp.x - picnicSpot[0], hp.z - picnicSpot[1]) < 4.4) {
        triggerPicnicFinale();
      }
    }

    // 5. Floating world-space prompt pill over the nearest NPC or collectible
    const rect = H.renderer.domElement.getBoundingClientRect();
    const uiBusy = state.dialogueOpen || state.albumOpen || state.finaleModalOpen;
    let best = null, bestD = 7.4;
    if (!uiBusy && !state.listen.active) {
      for (const it of interactables) {
        if (it.collected || !it.handle.group.visible) continue;
        if (it.id === 'finale_basket' && !isPicnicUnfolded()) continue;
        if (it.type !== 'npc' && it.type !== 'collectible') continue;
        const d = Math.hypot(hp.x - it.x, hp.z - it.z);
        if (d < bestD) { bestD = d; best = it; }
      }
    }
    nearestPromptItem = best;
    if (best) {
      projV.set(best.x, best.type === 'npc' ? 3.9 : 2.1, best.z).project(H.camera);
      if (projV.z < 1 && Math.abs(projV.x) < 0.92 && Math.abs(projV.y) < 0.88) {
        const px = rect.left + (projV.x * 0.5 + 0.5) * rect.width;
        const py = rect.top + (-projV.y * 0.5 + 0.5) * rect.height;
        el.floatingPrompt.style.left = `${px}px`;
        el.floatingPrompt.style.top = `${py}px`;
        const iconId = best.type === 'npc'
          ? (best.id === 'npc_lulu' ? 'ico-owl' : 'ico-chat')
          : (best.id === 'item_ball' ? 'ico-ball' : 'ico-apple');
        el.floatingPrompt.innerHTML = `${svgIcon(iconId, 'ico ico-sm')}<span>${best.label}</span>`;
        el.floatingPrompt.classList.add('show');
      } else {
        el.floatingPrompt.classList.remove('show');
      }
    } else {
      el.floatingPrompt.classList.remove('show');
    }

    // 6. Floating World Quest Pins over Pip, Bella, Otto & Lulu
    for (const wp of worldPins) {
      const hidePin = uiBusy || state.listen.active || !state.bookOpen || nearestPromptItem === wp.item;
      if (hidePin) {
        wp.btn.classList.remove('visible');
        continue;
      }
      projV.set(wp.item.x, wp.spec.yOff, wp.item.z).project(H.camera);
      const inView = projV.z < 1 && Math.abs(projV.x) < 0.92 && projV.y > -0.82 && projV.y < 0.82;
      if (!inView) {
        wp.btn.classList.remove('visible');
        continue;
      }
      const px = rect.left + (projV.x * 0.5 + 0.5) * rect.width;
      const py = rect.top + (-projV.y * 0.5 + 0.5) * rect.height;
      // Avoid overlapping top-left / top-right HUD cards
      if (py < 92 && (px < 360 || px > rect.width - 360)) {
        wp.btn.classList.remove('visible');
        continue;
      }
      wp.btn.style.left = `${px}px`;
      wp.btn.style.top = `${py}px`;
      const st = getPinState(wp.spec.id);
      if (st !== wp.lastState) {
        wp.lastState = st;
        wp.btn.classList.toggle('done', st === 'done');
        wp.btn.classList.toggle('ready', st === 'ready');
        wp.btn.classList.toggle('owl', st === 'owl');
        if (st === 'done') {
          wp.disc.innerHTML = svgIcon('ico-star', 'ico ico-sm');
        } else if (st === 'owl') {
          wp.disc.innerHTML = svgIcon('ico-owl', 'ico ico-md');
        } else if (st === 'ready') {
          wp.disc.innerHTML = svgIcon('ico-check', 'ico ico-sm');
        } else {
          wp.disc.textContent = '!';
        }
      }
      wp.btn.classList.add('visible');
    }
  });

  updateHUD();

  // Optional ?demo= hook for visual QA screenshots
  const demo = new URLSearchParams(location.search).get('demo');
  if (demo === 'listen') {
    setTimeout(() => startListeningChallenge(), 1100);
  } else if (demo === 'finale') {
    setTimeout(() => {
      state.quests.cat_ball = 'done';
      state.quests.baker_bread = 'done';
      state.quests.gardener_apples = 'done';
      state.quests.listen_owl = 'done';
      triggerPicnicFinale();
    }, 900);
  }

  // Expose debug/QA hooks for verification
  window.__ceylingGame = {
    state,
    interactById: (id) => {
      const it = interactables.find((x) => x.id === id);
      if (it) interactWith(it);
      return !!it;
    },
    startListening: startListeningChallenge,
    stopListening: stopListeningChallenge,
    testBridgeWalk: () => {
      const bella = interactables.find((x) => x.id === 'npc_bella');
      if (bella) walkToAndInteract(bella);
      return walkQueue.map((w) => [w.x, w.z, w.isWaypoint]);
    },
    triggerFinale: triggerPicnicFinale,
    openAlbum: () => toggleAlbum(true),
    closeAlbum: () => toggleAlbum(false),
    closeDialogue,
  };
}
