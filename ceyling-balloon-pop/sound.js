// Ceyling: Clay Balloon Pop — Tactile Web Audio Clay SFX + English Speech Helper
// Zero external audio dependencies; unlocks cleanly on first user gesture.

const MUTE_KEY = 'ceyling-balloon-muted';

export function createBalloonSounds() {
  let ctx = null, master = null, noiseBuf = null;
  let muted = false;
  try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch { /* ignore */ }

  let preferredVoice = null;
  const pickVoice = () => {
    if (!('speechSynthesis' in window)) return null;
    const vs = window.speechSynthesis.getVoices();
    return vs.find((v) => /en[-_]GB/i.test(v.lang) && /female|libby|sonia|serena|google/i.test(v.name))
      || vs.find((v) => /en[-_]US/i.test(v.lang) && /samantha|aria|jenny|google/i.test(v.name))
      || vs.find((v) => /^en/i.test(v.lang)) || null;
  };
  if ('speechSynthesis' in window) {
    preferredVoice = pickVoice();
    window.speechSynthesis.onvoiceschanged = () => { preferredVoice = pickVoice(); };
  }

  const ensure = () => {
    if (ctx) return ctx;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    try {
      ctx = new Ctor();
      master = ctx.createGain();
      master.gain.value = 0.85;
      master.connect(ctx.destination);
      const len = Math.floor(ctx.sampleRate * 0.25);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    } catch { ctx = null; }
    return ctx;
  };

  const unlock = () => {
    const c = ensure();
    if (!c) return false;
    if (c.state === 'suspended' || c.state === 'interrupted') c.resume?.().catch?.(() => {});
    return true;
  };

  const tone = (from, to, dur, vol, at = 0, type = 'sine') => {
    if (muted || !ensure()) return;
    const t0 = ctx.currentTime + at;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  };

  const pop = () => {
    if (muted || !ensure()) return;
    const t0 = ctx.currentTime;
    // Brief rubbery stretch tick followed by crisp balloon POP!
    tone(320, 520, 0.09, 0.14, 0, 'triangle');
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(1400, t0 + 0.24);
    filt.Q.value = 1.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0 + 0.23);
    g.gain.linearRampToValueAtTime(0.55, t0 + 0.245);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.36);
    src.connect(filt); filt.connect(g); g.connect(master);
    src.start(t0 + 0.23); src.stop(t0 + 0.38);
    // Warm clay thwump
    tone(210, 62, 0.14, 0.32, 0.24, 'sine');
  };

  const hit = () => {
    tone(523.25, 659.25, 0.11, 0.22, 0, 'triangle');
    tone(659.25, 783.99, 0.15, 0.22, 0.07, 'sine');
  };

  const win = () => {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, f * 1.01, 0.24, 0.22, i * 0.09, 'triangle'));
  };

  const land = () => {
    // Gentle falling whistle (0.56s -> 1.04s) + soft cushion boing (1.06s)
    tone(560, 210, 0.46, 0.16, 0.56, 'sine');
    tone(175, 92, 0.18, 0.30, 1.06, 'sine');
    tone(150, 215, 0.16, 0.18, 1.18, 'triangle');
  };

  const speak = (text) => {
    if (muted || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text));
      u.lang = preferredVoice?.lang || 'en-US';
      if (preferredVoice) u.voice = preferredVoice;
      u.rate = 0.86; u.pitch = 1.06; u.volume = 0.95;
      window.speechSynthesis.speak(u);
    } catch { /* ignore */ }
  };

  return {
    get muted() { return muted; },
    unlock,
    toggle() {
      muted = !muted;
      try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch { /* ignore */ }
      if (muted && 'speechSynthesis' in window) window.speechSynthesis.cancel();
      return muted;
    },
    hit,
    pop,
    win,
    land,
    speak,
  };
}
