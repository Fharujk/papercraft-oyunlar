// Ceyling: Milo's Paper Village — Interactive English Discovery & Story Engine
// Tailored for Elementary 2nd-4th Grade (ages 7-10): vocabulary, prepositions, polite patterns, zero fail state.

import * as THREE from 'three';
import { FeltPianoPlayer } from 'papercraft/lib/paper-music.js';

// ---- 1. English Discovery Dictionary (14 Words & Patterns) ----
export const WORDS = {
  red_apple:     { id: 'red_apple',     en: 'a red apple',     tr: 'kırmızı bir elma',    pattern: 'I see a red apple!',             emoji: '🍎', cat: 'Food' },
  warm_bread:    { id: 'warm_bread',    en: 'a warm bread',    tr: 'sıcak bir ekmek',     pattern: 'Can I have a warm bread, please?', emoji: '🍞', cat: 'Food' },
  picnic_basket: { id: 'picnic_basket', en: 'a picnic basket', tr: 'bir piknik sepeti',   pattern: 'Here is a picnic basket!',       emoji: '🧺', cat: 'Picnic' },
  blue_ball:     { id: 'blue_ball',     en: 'a blue ball',     tr: 'mavi bir top',        pattern: 'The blue ball is under the bridge!', emoji: '🔵', cat: 'Objects' },
  sleepy_cat:    { id: 'sleepy_cat',    en: 'a sleepy cat',    tr: 'uykulu bir kedi',     pattern: 'Hello, sleepy cat!',             emoji: '🐱', cat: 'Animals' },
  white_duck:    { id: 'white_duck',    en: 'a white duck',    tr: 'beyaz bir ördek',     pattern: 'Look! A white duck is in the water.', emoji: '🦆', cat: 'Animals' },
  wooden_bridge: { id: 'wooden_bridge', en: 'a wooden bridge', tr: 'ahşap bir köprü',     pattern: 'Let us walk over the wooden bridge!', emoji: '🌉', cat: 'Places' },
  bakery:        { id: 'bakery',        en: 'a bakery',        tr: 'bir fırın',           pattern: 'The bakery smells so good!',     emoji: '🏪', cat: 'Places' },
  yellow_house:  { id: 'yellow_house',  en: 'a yellow house',  tr: 'sarı bir ev',         pattern: 'That is a yellow house.',        emoji: '🏡', cat: 'Places' },
  stone_well:    { id: 'stone_well',    en: 'a stone well',    tr: 'taş bir kuyu',        pattern: 'There is a stone well next to the path.', emoji: '🪣', cat: 'Places' },
  tall_tree:     { id: 'tall_tree',     en: 'a tall tree',     tr: 'uzun bir ağaç',       pattern: 'Apples grow behind the tall tree.', emoji: '🌳', cat: 'Nature' },
  flower_bush:   { id: 'flower_bush',   en: 'a flower bush',   tr: 'çiçekli bir çalı',    pattern: 'Butterflies love the flower bush!', emoji: '🌼', cat: 'Nature' },
  blue_boat:     { id: 'blue_boat',     en: 'a blue boat',     tr: 'mavi bir kayık',      pattern: 'There is a blue boat on the river.', emoji: '⛵', cat: 'Objects' },
  wooden_bench:  { id: 'wooden_bench',  en: 'a wooden bench',  tr: 'ahşap bir bank',      pattern: 'I can sit on the wooden bench.', emoji: '🪑', cat: 'Objects' },
};

const WORD_LIST = Object.values(WORDS);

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

// ---- 2. Main Game Controller ----
export function initVillageGame({
  H,
  miloHero,
  interactables,
  clickMark,
  picnicSpot,
  openVillage,
  unfoldPicnicFinale,
  isPicnicUnfolded,
  spawnConfetti,
}) {
  const state = {
    discovered: new Set(),
    hasBall: false,
    applesFound: 0,
    quests: {
      cat_ball: 'new',        // 'new' | 'active' | 'done'
      baker_bread: 'new',     // 'new' | 'done'
      gardener_apples: 'new', // 'new' | 'active' | 'done'
    },
    finaleTriggered: false,
    voiceEnabled: true,
    musicEnabled: false,
    musicStarted: false,
    bookOpen: true,
    hintVisible: true,
    dialogueOpen: false,
    albumOpen: false,
  };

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
    picnicActionBtn: document.getElementById('picnic-go-btn'),
    wordCount: document.getElementById('word-count'),
    btnAlbum: document.getElementById('btn-album'),
    btnVoice: document.getElementById('btn-voice'),
    btnMusic: document.getElementById('btn-music'),
    btnFold: document.getElementById('btn-fold'),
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

    // Update Picnic Checklist chips
    el.chipBasket.classList.toggle('done', state.quests.cat_ball === 'done');
    el.chipBread.classList.toggle('done', state.quests.baker_bread === 'done');
    el.chipApples.classList.toggle('done', state.quests.gardener_apples === 'done');
    el.chipApples.querySelector('.chip-val').textContent =
      state.quests.gardener_apples === 'done' ? '3/3 ✓' : `${state.applesFound}/3`;

    // Contextual gentle quest guidance (English + short friendly emoji cue)
    if (state.finaleTriggered) {
      el.questHint.innerHTML = '🎉 <strong>Picnic time!</strong> Keep exploring to find all 14 words!';
      el.picnicActionBtn.hidden = true;
    } else if (allQuestsDone()) {
      el.questHint.innerHTML = '✨ All ready! Go to the <strong>picnic clearing</strong>!';
      el.picnicActionBtn.hidden = false;
    } else if (state.quests.cat_ball !== 'done' && state.hasBall) {
      el.questHint.innerHTML = '🔵 Bring the <strong>blue ball</strong> back to <strong>Pip the Cat</strong>!';
      el.picnicActionBtn.hidden = true;
    } else if (state.quests.gardener_apples !== 'done' && state.applesFound >= 3) {
      el.questHint.innerHTML = '🍎 Bring the <strong>three red apples</strong> to <strong>Otto</strong>!';
      el.picnicActionBtn.hidden = true;
    } else if (state.quests.cat_ball === 'active') {
      el.questHint.innerHTML = '🔍 Find Pip\'s <strong>blue ball</strong> <em>under</em> the bridge!';
      el.picnicActionBtn.hidden = true;
    } else if (state.quests.gardener_apples === 'active') {
      el.questHint.innerHTML = `🔍 Find <strong>three red apples</strong> (${state.applesFound}/3) in the orchard!`;
      el.picnicActionBtn.hidden = true;
    } else {
      el.questHint.innerHTML = '👋 Tap villagers & objects to explore in <strong>English</strong>!';
      el.picnicActionBtn.hidden = true;
    }

    // Persist progress so Ceyling Paper Atlas displays earned stars & words!
    try {
      const key = 'ceyling_progress_v1';
      const data = JSON.parse(localStorage.getItem(key) || '{}');
      const doneCount =
        (state.quests.cat_ball === 'done' ? 1 : 0) +
        (state.quests.baker_bread === 'done' ? 1 : 0) +
        (state.quests.gardener_apples === 'done' ? 1 : 0);
      const prev = data.milo_village || { stars: 0, words: 0 };
      data.milo_village = {
        stars: Math.max(prev.stars || 0, state.finaleTriggered ? 3 : doneCount),
        words: Math.max(prev.words || 0, state.discovered.size),
        finale: Boolean(prev.finale || state.finaleTriggered),
      };
      localStorage.setItem(key, JSON.stringify(data));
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

    el.wordEmoji.textContent = w.emoji;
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

  function openDialogue({ avatar, name, html, speech, tr, choices = [], buttonLabel = 'Got it!', onClose = null }) {
    state.dialogueOpen = true;
    stopWalkTarget();
    el.wordCard.classList.remove('open');

    el.dlgAvatar.textContent = avatar;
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
        btn.innerHTML = `<span class="choice-icon">${ch.icon}</span><span class="choice-text">${ch.label}</span><span class="choice-say" title="Listen">🔊</span>`;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (e.target.classList.contains('choice-say')) {
            speakEnglish(ch.speak || ch.label);
            return;
          }
          ch.onPick(btn);
        });
        el.dlgChoices.appendChild(btn);
      });
    } else {
      const ok = document.createElement('button');
      ok.className = 'paper-btn primary';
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

  // ---- Sticker Album Sheet (paper-ui.md Section 3: blind prints for unfound words) ----
  function renderAlbum() {
    el.albumProgress.textContent = `${state.discovered.size} of ${WORD_LIST.length} stickers collected`;
    el.albumGrid.innerHTML = '';
    for (const w of WORD_LIST) {
      const found = state.discovered.has(w.id);
      const card = document.createElement('button');
      card.className = `sticker-cell ${found ? 'found' : 'blind'}`;
      card.innerHTML = found
        ? `<div class="st-emoji">${w.emoji}</div><div class="st-en">${w.en}</div><div class="st-tr">${w.tr}</div><div class="st-say">🔊 Listen</div>`
        : `<div class="st-emoji">${w.emoji}</div><div class="st-en">? ? ?</div><div class="st-tr">${w.cat}</div>`;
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
    el.btnVoice.textContent = state.voiceEnabled ? '🔊 Voice' : '🔇 Voice';
    if (!state.voiceEnabled && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  });

  el.btnMusic.addEventListener('click', (e) => {
    e.stopPropagation();
    state.musicEnabled = !state.musicEnabled;
    el.btnMusic.classList.toggle('active', state.musicEnabled);
    el.btnMusic.textContent = state.musicEnabled ? '🎵 Music On' : '🎵 Music';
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
    el.btnFold.textContent = state.bookOpen ? '📖 Fold' : '📖 Open';
  });

  // ---- Grand Finale: Unfold Pop-Up Picnic! ----
  function triggerPicnicFinale() {
    if (state.finaleTriggered) return;
    state.finaleTriggered = true;
    state.discovered.add('picnic_basket');
    unfoldPicnicFinale();
    playChime([65, 69, 72, 77, 81, 84]);
    updateHUD();

    speakEnglish('Hooray! Welcome to the picnic! You helped everyone in the paper village!');

    setTimeout(() => {
      el.finaleWords.innerHTML = [
        '🔵 <strong>under</strong> the bridge — <em>a blue ball</em>',
        '🍞 <strong>Can I have</strong> a warm bread, <strong>please</strong>?',
        '🍎 <strong>three red apples</strong> — <em>behind the trees</em>',
        '🧺 <strong>Here you are! Thank you!</strong>',
      ].map((line) => `<li>${line}</li>`).join('');
      el.finaleOverlay.classList.add('open');
    }, 1500);
  }

  el.finaleExplore.addEventListener('click', (e) => {
    e.stopPropagation();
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
        avatar: '🐱',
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
        avatar: '🐱',
        name: 'Pip the Cat',
        html: 'Meow! You found my <strong>blue ball</strong>! <strong>Thank you!</strong><br>Here is a <strong>picnic basket</strong> for you! 🧺',
        speech: 'Meow! You found my blue ball! Thank you! Here is a picnic basket for you!',
        tr: 'Miyav! Mavi topumu buldun! Teşekkür ederim! İşte senin için bir piknik sepeti!',
        buttonLabel: 'Thank you, Pip! 🧺',
        onClose: checkAutoFinaleReady,
      });
      return;
    }

    state.quests.cat_ball = 'active';
    updateHUD();
    openDialogue({
      avatar: '🐱',
      name: 'Pip the Cat',
      html: 'Meow! Hello! Can you help me?<br>My <strong>blue ball</strong> is <span class="hl-prep">under</span> the <strong>bridge</strong>! 🔵',
      speech: 'Meow! Hello! Can you help me? My blue ball is under the bridge!',
      tr: 'Miyav! Merhaba! Bana yardım edebilir misin? Mavi topum köprünün altında!',
      buttonLabel: 'Let\'s look under the bridge!',
    });
  }

  function handleBellaBaker(item) {
    state.discovered.add('bakery');
    updateHUD();

    if (state.quests.baker_bread === 'done') {
      openDialogue({
        avatar: '👩‍🍳',
        name: 'Bella the Baker',
        html: 'Enjoy your <strong>warm bread</strong> at the picnic! 🍞',
        speech: 'Enjoy your warm bread at the picnic!',
        tr: 'Piknikte sıcak ekmeğinin tadını çıkar!',
      });
      return;
    }

    openDialogue({
      avatar: '👩‍🍳',
      name: 'Bella the Baker',
      html: 'Hello! Welcome to my <strong>bakery</strong>!<br>What do you need for the picnic? Tap the right card:',
      speech: 'Hello! Welcome to my bakery! What do you need for the picnic?',
      tr: 'Merhaba! Fırınıma hoş geldin! Piknik için neye ihtiyacın var? Doğru kartı seç:',
      choices: [
        {
          icon: '🍞',
          label: '"A <strong>warm bread</strong>, please!"',
          speak: 'A warm bread, please!',
          onPick: () => {
            state.quests.baker_bread = 'done';
            state.discovered.add('warm_bread');
            spawnConfetti(item.x, item.z, 22);
            playChime([72, 76, 79, 84]);
            updateHUD();
            openDialogue({
              avatar: '👩‍🍳',
              name: 'Bella the Baker',
              html: '<strong>Here you are!</strong> One <strong>warm bread</strong> for your picnic! 🍞✨',
              speech: 'Here you are! One warm bread for your picnic!',
              tr: 'Buyur! Pikniğin için bir sıcak ekmek!',
              buttonLabel: 'Thank you, Bella! 🍞',
              onClose: checkAutoFinaleReady,
            });
          },
        },
        {
          icon: '👒',
          label: '"A <strong>yellow hat</strong>, please!"',
          speak: 'A yellow hat, please!',
          onPick: (btn) => {
            btn.classList.add('wiggle');
            setTimeout(() => btn.classList.remove('wiggle'), 500);
            el.dlgText.innerHTML = 'Haha! You can\'t eat a <strong>yellow hat</strong>! 👒<br>Try again — what smells yummy in the <strong>bakery</strong>?';
            el.dlgTr.textContent = 'Haha! Sarı bir şapkayı yiyemezsin! Tekrar dene — fırında ne mis gibi kokuyor?';
            currentDlgSpeech = 'Haha! You cannot eat a yellow hat! Try again!';
            speakEnglish(currentDlgSpeech);
          },
        },
        {
          icon: '🥾',
          label: '"A <strong>brown boot</strong>, please!"',
          speak: 'A brown boot, please!',
          onPick: (btn) => {
            btn.classList.add('wiggle');
            setTimeout(() => btn.classList.remove('wiggle'), 500);
            el.dlgText.innerHTML = 'Oops! That is a <strong>brown boot</strong>! 🥾<br>Try again — ask politely for food!';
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
        avatar: '🧑‍🌾',
        name: 'Otto the Gardener',
        html: 'Those <strong>three red apples</strong> are super sweet! Have a fun picnic! 🍎',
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
        avatar: '🧑‍🌾',
        name: 'Otto the Gardener',
        html: 'Great job! <strong>One, two, three red apples!</strong> 🍎🍎🍎<br>Take them to the picnic!',
        speech: 'Great job! One, two, three red apples! Take them to the picnic!',
        tr: 'Harika iş! Bir, iki, üç kırmızı elma! Onları pikniğe götür!',
        buttonLabel: 'Thank you, Otto! 🍎',
        onClose: checkAutoFinaleReady,
      });
      return;
    }

    state.quests.gardener_apples = 'active';
    updateHUD();
    const left = 3 - state.applesFound;
    openDialogue({
      avatar: '🧑‍🌾',
      name: 'Otto the Gardener',
      html: `Hello, friend! Look <span class="hl-prep">behind</span> the orchard trees!<br>Can you find <strong>${left === 3 ? 'three' : left} red apple${left > 1 ? 's' : ''}</strong>? 🍎`,
      speech: `Hello, friend! Look behind the orchard trees! Can you find ${left === 3 ? 'three' : left} red ${left > 1 ? 'apples' : 'apple'}?`,
      tr: 'Merhaba arkadaşım! Meyve ağaçlarının arkasına bak! Üç kırmızı elma bulabilir misin?',
      buttonLabel: 'I will find them! 🍎',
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
    bouncePiece(item);

    if (item.type === 'npc') {
      if (item.id === 'npc_pip') handlePipCat(item);
      else if (item.id === 'npc_bella') handleBellaBaker(item);
      else if (item.id === 'npc_otto') handleOttoGardener(item);
      return;
    }
    if (item.type === 'collectible') {
      collectItem(item);
      return;
    }
    // Free discovery!
    showWordCard(item.wordId);
  }

  // ---- Tap-to-Walk + Ground Click Mark + Raycasting ----
  let walkGoal = null; // { x, z, onArrive, lastDist, stallT }
  let clickFade = 0;

  function stopWalkTarget() {
    walkGoal = null;
    window.__papercraft?.steer(null);
  }

  function walkToSpot(x, z, onArrive = null) {
    const cx = THREE.MathUtils.clamp(x, H.walkArea.x0 + 0.5, H.walkArea.x1 - 0.5);
    const cz = THREE.MathUtils.clamp(z, H.walkArea.z0 + 0.5, H.walkArea.z1 - 0.5);
    walkGoal = { x: cx, z: cz, onArrive, lastDist: Infinity, stallT: 0 };
    clickMark.position.set(cx, 0.04, cz);
    clickMark.rotation.z = ((cx * 13 + cz * 7) % 6.28);
    clickMark.visible = true;
    clickFade = 1.0;
    dismissStartHint();
  }

  function dismissStartHint() {
    if (!state.hintVisible) return;
    state.hintVisible = false;
    el.startHint?.classList.add('fade');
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
    if (distPx > 8) return; // was a camera drag
    if (state.dialogueOpen || state.albumOpen) return;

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

    // If clicked very near an interactable on the ground (forgiving for young kids!)
    if (!picked && hasGroundHit) {
      let bestD = 2.6;
      for (const it of activeItems) {
        const d = Math.hypot(hitPt.x - it.x, hitPt.z - it.z);
        if (d < bestD) { bestD = d; picked = it; }
      }
    }

    const hp = window.__papercraft.heroPos;
    if (picked) {
      const distToHero = Math.hypot(hp.x - picked.x, hp.z - picked.z);
      if (distToHero <= picked.radius) {
        interactWith(picked);
      } else {
        // Walk near the object and interact on arrival!
        const ang = Math.atan2(hp.z - picked.z, hp.x - picked.x);
        const approach = Math.min(picked.radius * 0.55, 2.4);
        walkToSpot(picked.x + Math.cos(ang) * approach, picked.z + Math.sin(ang) * approach, () => {
          interactWith(picked);
        });
      }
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

    // 1. Tap-to-walk steering
    if (walkGoal && !state.dialogueOpen && !state.albumOpen) {
      const dx = walkGoal.x - hp.x;
      const dz = walkGoal.z - hp.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.85) {
        const cb = walkGoal.onArrive;
        stopWalkTarget();
        cb?.();
      } else {
        pc.steer(dx, dz);
        if (walkGoal.lastDist - d < 0.025 * dt * 60) {
          walkGoal.stallT += dt;
          if (walkGoal.stallT > 0.65) {
            // Reached closest walkable point (e.g., near brook or cottage): run onArrive if close enough
            const cb = walkGoal.onArrive;
            stopWalkTarget();
            if (d < 5.5) cb?.();
          }
        } else {
          walkGoal.stallT = 0;
          walkGoal.lastDist = d;
        }
      }
    }

    // 2. Ground click mark fade
    if (clickMark.visible) {
      if (!walkGoal) clickFade = Math.max(0, clickFade - dt * 1.4);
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
          // Gentle rocking on glue tab (paper-ui.md Section 2)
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
    let best = null, bestD = 7.4;
    if (!state.dialogueOpen && !state.albumOpen) {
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
      projV.set(best.x, best.type === 'npc' ? 3.8 : 2.1, best.z).project(H.camera);
      if (projV.z < 1 && Math.abs(projV.x) < 0.92 && Math.abs(projV.y) < 0.88) {
        const rect = H.renderer.domElement.getBoundingClientRect();
        const px = rect.left + (projV.x * 0.5 + 0.5) * rect.width;
        const py = rect.top + (-projV.y * 0.5 + 0.5) * rect.height;
        el.floatingPrompt.style.left = `${px}px`;
        el.floatingPrompt.style.top = `${py}px`;
        const icon = best.type === 'npc' ? '💬' : (best.id === 'item_ball' ? '🔵' : '🍎');
        el.floatingPrompt.textContent = `${icon} ${best.label}`;
        el.floatingPrompt.classList.add('show');
      } else {
        el.floatingPrompt.classList.remove('show');
      }
    } else {
      el.floatingPrompt.classList.remove('show');
    }
  });

  updateHUD();

  // Expose debug/QA hooks for verification
  window.__ceylingGame = {
    state,
    interactById: (id) => {
      const it = interactables.find((x) => x.id === id);
      if (it) interactWith(it);
      return !!it;
    },
    triggerFinale: triggerPicnicFinale,
    openAlbum: () => toggleAlbum(true),
    closeAlbum: () => toggleAlbum(false),
    closeDialogue,
  };
}
