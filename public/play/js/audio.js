// Original chiptune loop and effects, synthesised with Web Audio.
const Sound = (() => {
  let ctx, timer, step = 0;
  const volume = { music: .7, sfx: .8 };
  const melody = [72, 0, 76, 79, 81, 0, 79, 0, 76, 74, 72, 0, 74, 0, 0, 0, 69, 0, 72, 76, 79, 0, 76, 0, 74, 76, 74, 0, 72, 0, 0, 0];
  const bass = [48, 45, 41, 43, 45, 41, 43, 48];
  function tone(midi, dur, type, vol, delay = 0) {
    if (!ctx || vol <= 0) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + delay;
    o.type = type; o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
  }
  const fx = { step: [[40, .04]], pick: [[76, .08], [83, .12]], bad: [[48, .15], [43, .2]], talk: [[67, .05]], water: [[88, .06], [81, .08]], hit: [[52, .08], [40, .1]], win: [[72, .12], [76, .12], [79, .12], [84, .35]], dig: [[45, .08]] };
  return {
    volume,
    start() {
      try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch { return; }
      if (timer) return;
      timer = setInterval(() => {
        if (document.hidden) return;
        const n = melody[step % melody.length];
        if (n) tone(n, .3, 'triangle', .05 * volume.music);
        if (step % 4 === 0) tone(bass[(step / 4) % bass.length], .8, 'sine', .07 * volume.music);
        step++;
      }, 240);
    },
    play(name) { (fx[name] || []).forEach(([n, d], i) => tone(n, d, 'square', (name === 'step' ? .015 : .044) * volume.sfx, i * .08)); },
  };
})();
