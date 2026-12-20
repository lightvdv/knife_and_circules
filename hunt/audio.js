let ctx,
  out,
  noise,
  enabled = true,
  next = 0,
  n = 0,
  voiceTime = 0;
export function init(on) {
  enabled = on;
  if (!ctx) {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    let d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  ctx.resume();
  out.gain.value = enabled ? 0.45 : 0;
}
function tone(f, end, duration, volume, type = "sine", delay = 0) {
  if (!ctx || !enabled) return;
  let t = ctx.currentTime + delay,
    a = ctx.createGain(),
    s;
  if (type === "noise") {
    s = ctx.createBufferSource();
    s.buffer = noise;
    let filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = f;
    s.connect(filter);
    filter.connect(a);
  } else {
    s = ctx.createOscillator();
    s.type = type;
    s.frequency.setValueAtTime(f, t);
    s.frequency.exponentialRampToValueAtTime(end, t + duration);
    s.connect(a);
  }
  a.gain.setValueAtTime(0.0001, t);
  a.gain.linearRampToValueAtTime(volume, t + Math.min(duration * 0.1, 0.06));
  a.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  a.connect(out);
  s.start(t);
  s.stop(t + duration);
}
export function sound(id) {
  if (id === "bow") tone(1220, 190, 0.33, 0.19, "triangle");
  if (id === "gun") {
    tone(3000, 0, 0.44, 1.2, "noise");
    tone(165, 33, 0.38, 1.1, "triangle");
    tone(720, 0, 1, 0.42, "noise", 0.13);
  }
  if (id === "hit") tone(510, 0, 0.27, 0.86, "noise");
  if (id === "foot") tone(670, 0, 0.21, 0.33, "noise");
  if (id === "hoof")
    for (let d of [0, 0.105]) tone(240, 62, 0.12, 0.48, "triangle", d);
  if (id === "bell")
    for (let f of [174, 349, 522, 725, 1110]) tone(f, f * 0.995, 3, 55 / f);
  if (id === "dog")
    for (let d of [0, 0.36]) tone(245, 89, 0.24, 0.19, "sawtooth", d);
  if (id === "thunder") tone(186, 0, 2, 1.3, "noise");
  if (id === "select") tone(622, 467, 0.24, 0.14);
  if (
    id === "voice" &&
    enabled &&
    window.speechSynthesis &&
    Date.now() > voiceTime
  ) {
    let u = new SpeechSynthesisUtterance("К мосту! Он в лесу!");
    u.lang = "ru-RU";
    u.pitch = 0.65;
    u.volume = 0.42;
    voiceTime = Date.now() + 20000;
    speechSynthesis.speak(u);
  }
}
export function music(alert, rain) {
  if (!ctx || !enabled || ctx.currentTime < next) return;
  next = ctx.currentTime + (alert ? 0.27 : 0.61);
  let f = [
    146.83, 220, 293.66, 349.23, 329.63, 220, 196, 164.81, 146.83, 174.61, 220,
    293.66, 261.63, 220, 174.61, 164.81,
  ][n++ % 16];
  tone(f, f, 1.7, 0.083, "triangle");
  tone(f * 2, f * 2, 0.62, 0.027);
  if (n % 4 === 1) tone(n % 16 < 8 ? 73.42 : 65.41, 73.42, 3, 0.16);
  if (alert) tone(100, 35, 0.4, 0.45, "triangle");
  if (rain || n % 2 === 0)
    tone(rain ? 4500 : 650, 0, 1.9, rain ? 0.07 : 0.045, "noise");
  if (n % 19 === 0 && !rain) tone(1860, 2770, 0.26, 0.04);
}
