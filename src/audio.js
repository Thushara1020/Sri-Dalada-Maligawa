export function createAmbientAudio(isInside) {
  let context, master, source, timer, playing = false;
  function note(frequency, start, duration, volume, finish = frequency) {
    const oscillator = context.createOscillator(), gain = context.createGain();
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(finish, start + duration);
    gain.gain.setValueAtTime(.0001, start); gain.gain.exponentialRampToValueAtTime(volume, start + .025);
    gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    oscillator.connect(gain).connect(master); oscillator.start(start); oscillator.stop(start + duration + .03);
  }
  function birds() {
    if (!playing) return;
    if (!isInside()) {
      const now = context.currentTime, base = 1300 + Math.random() * 700;
      for (let i = 0; i < 3; i++) note(base * (1 + .14 * i), now + .19 * i, .16, .018, base * 1.2);
    }
    timer = setTimeout(birds, 4600 + Math.random() * 6000);
  }
  function visibility() {
    if (!playing || !context) return;
    if (document.hidden) context.suspend(); else context.resume();
  }
  document.addEventListener('visibilitychange', visibility);
  return {
    async toggle() {
      if (!context) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) throw new Error('Web Audio unavailable');
        context = new Audio(); master = context.createGain(); master.gain.value = 0; master.connect(context.destination);
        const buffer = context.createBuffer(1, context.sampleRate * 5, context.sampleRate), data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        source = context.createBufferSource(); source.buffer = buffer; source.loop = true;
        const filter = context.createBiquadFilter(), gain = context.createGain();
        filter.type = 'lowpass'; filter.frequency.value = 740; gain.gain.value = .13;
        source.connect(filter).connect(gain).connect(master); source.start();
      }
      await context.resume(); playing = !playing;
      master.gain.setTargetAtTime(playing ? .8 : 0, context.currentTime, .09);
      clearTimeout(timer);
      if (playing) {
        [329.63, 659.05, 823.3, 995.4].forEach((frequency, i) => note(frequency, context.currentTime, 8 - i, .047 / (i + 1)));
        timer = setTimeout(birds, 2300);
      }
      return playing;
    },
    dispose() {
      playing = false; clearTimeout(timer); document.removeEventListener('visibilitychange', visibility);
      if (source) source.stop(); if (context) context.close();
    }
  };
}
