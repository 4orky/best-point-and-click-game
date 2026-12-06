// Synthesised sound: rain noise, a kettle whistle and small chimes.
// Everything is generated with WebAudio — no audio files, no network.
// All of it is guarded: in a headless run, or before any click, the audio
// context may not exist, and the game must never throw over sound.
export function createAudio() {
  let ctx = null;
  let rain = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      // Rain: a looped noise buffer through a low-pass filter, quiet.
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 900;
      const gain = ctx.createGain();
      gain.gain.value = muted ? 0 : 0.05;
      src.connect(filter).connect(gain).connect(ctx.destination);
      src.start();
      rain = { gain };
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, when, dur, vol, type = 'sine') {
    if (!ctx || muted) return;
    try {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0, ctx.currentTime + when);
      g.gain.linearRampToValueAtTime(vol, ctx.currentTime + when + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + dur);
      osc.connect(g).connect(ctx.destination);
      osc.start(ctx.currentTime + when);
      osc.stop(ctx.currentTime + when + dur + 0.05);
    } catch {
      // Sound is garnish; never let it break the game.
    }
  }

  return {
    unlock() {
      const c = ensure();
      if (c && c.state === 'suspended') c.resume().catch(() => {});
    },
    chime() {
      ensure();
      tone(660, 0, 0.35, 0.12);
      tone(990, 0.09, 0.4, 0.1);
    },
    whistle() {
      ensure();
      if (!ctx || muted) return;
      try {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1400, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(2100, ctx.currentTime + 0.9);
        g.gain.setValueAtTime(0.0001, ctx.currentTime);
        g.gain.linearRampToValueAtTime(0.07, ctx.currentTime + 0.2);
        g.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 1.0);
        osc.connect(g).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 1.05);
      } catch {
        // Garnish only.
      }
    },
    pour() {
      ensure();
      tone(520, 0, 0.25, 0.08, 'triangle');
      tone(780, 0.12, 0.3, 0.08, 'triangle');
    },
    dawn() {
      ensure();
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.6, 0.1));
    },
    toggleMute() {
      muted = !muted;
      if (rain) rain.gain.value = muted ? 0 : 0.05;
      return muted;
    },
    isMuted() {
      return muted;
    },
  };
}
