// Butun sesler Web Audio ile kod icinde uretilir; disaridan ses dosyasi kullanilmaz.
const DIZI = { merkez: [0, 2, 4, 7, 9], fizik: [0, 2, 5, 7, 9], kimya: [0, 3, 5, 7, 10], biyo: [0, 2, 4, 7, 11], mat: [0, 2, 4, 6, 9], gorev: [0, 2, 7, 9] };
const KOK = { merkez: 57, fizik: 55, kimya: 54, biyo: 60, mat: 59, gorev: 57 };
const hz = (n) => 440 * 2 ** ((n - 69) / 12);

export class Ses {
  constructor(ayar) { this.ayar = ayar; this.ctx = null; this.bolge = 'merkez'; this.son = {}; }
  baslat() { // tarayici ancak kullanici dokununca sese izin verir
    if (this.ctx) { this.ctx.resume(); return; }
    const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!C) return;
    this.ctx = new C(); this.ana = this.ctx.createDynamicsCompressor(); this.ana.connect(this.ctx.destination);
    this.mz = this.ctx.createGain(); this.ef = this.ctx.createGain(); this.mz.connect(this.ana); this.ef.connect(this.ana); this.guncelleAyar();
    this.vurus = 0; this.sonraki = this.ctx.currentTime + 0.3; this.zaman = setInterval(() => this.muzik(), 90);
  }
  guncelleAyar() { if (!this.ctx) return; const t = this.ctx.currentTime; this.mz.gain.setTargetAtTime(this.ayar.muzik * 0.35, t, 0.1); this.ef.gain.setTargetAtTime(this.ayar.efekt * 0.6, t, 0.05); }
  nota(f, t, sure, { tip = 'sine', ses = 0.3, cikis = this.ef, atak = 0.006, kay = 0, suz = 0 } = {}) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = tip; o.frequency.setValueAtTime(f, t); if (kay) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * kay), t + sure);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(ses, t + atak); g.gain.exponentialRampToValueAtTime(0.0004, t + sure);
    let u = o; if (suz) { const s = this.ctx.createBiquadFilter(); s.type = 'lowpass'; s.frequency.value = suz; u.connect(s); u = s; }
    u.connect(g).connect(cikis); o.start(t); o.stop(t + sure + 0.05); o.onended = () => { o.disconnect(); u.disconnect(); g.disconnect(); }; // birakilmazsa dugumler birikir
  }
  hisirti(t, sure, ses, f1, f2) {
    if (!this.gurultu) { const b = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.gurultu = b; }
    const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain(); s.buffer = this.gurultu; s.loop = true; f.type = 'bandpass'; f.Q.value = 0.9; f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + sure);
    g.gain.setValueAtTime(ses, t); g.gain.exponentialRampToValueAtTime(0.0004, t + sure); s.connect(f).connect(g).connect(this.ef); s.start(t, Math.random()); s.stop(t + sure); s.onended = () => { s.disconnect(); f.disconnect(); g.disconnect(); };
  }
  cal(ad, k = 1) {
    if (!this.ctx || this.ayar.efekt === 0) return; const t = this.ctx.currentTime; if (t - (this.son[ad] ?? -1) < 0.045) return; this.son[ad] = t;
    const N = (n, d, s, o) => this.nota(hz(n), t + d, s, o);
    ({
      tik: () => N(76, 0, 0.07, { tip: 'triangle', ses: 0.18 }),
      sec: () => { N(72, 0, 0.09, { tip: 'triangle', ses: 0.25 }); N(79, 0.05, 0.12, { tip: 'triangle', ses: 0.22 }); },
      adim: () => this.hisirti(t, 0.07, 0.16 * k, 420, 180),
      zipla: () => this.nota(240, t, 0.2, { tip: 'triangle', ses: 0.2, kay: 2.1 }),
      kon: () => this.hisirti(t, 0.12, 0.28, 300, 110),
      konus: () => this.nota(hz(66 + Math.random() * 9), t, 0.06, { tip: 'triangle', ses: 0.09, kay: 1.15 }),
      dogru: () => [72, 76, 79].forEach((n, i) => N(n, i * 0.08, 0.3, { tip: 'triangle', ses: 0.26 })),
      yanlis: () => { N(62, 0, 0.18, { tip: 'triangle', ses: 0.2 }); N(58, 0.12, 0.26, { tip: 'triangle', ses: 0.18 }); },
      olc: () => { this.hisirti(t, 0.05, 0.3, 3000, 1800); N(84, 0.04, 0.1, { ses: 0.16 }); },
      mekanik: () => { for (let i = 0; i < 5; i++) this.hisirti(t + i * 0.09, 0.06, 0.24, 900, 380); this.nota(70, t, 0.6, { tip: 'sawtooth', ses: 0.09, suz: 300, kay: 1.5 }); },
      tahta: () => { this.hisirti(t, 0.06, 0.36, 700, 260); this.nota(150 + Math.random() * 50, t, 0.09, { tip: 'triangle', ses: 0.2, kay: 0.6 }); },
      topla: () => [79, 83, 86, 91].forEach((n, i) => N(n, i * 0.055, 0.25, { ses: 0.2 })),
      su: () => this.hisirti(t, 0.45, 0.16, 900, 2200),
      buyu: () => this.nota(200, t, 0.7, { ses: 0.14, kay: 3 }),
      isin: () => this.nota(980, t, 0.1, { tip: 'triangle', ses: 0.13, kay: 0.45 }),
      top: () => this.nota(230, t, 0.18, { tip: 'triangle', ses: 0.12, kay: 0.7 }),
      robot: () => { N(50, 0, 0.12, { tip: 'square', ses: 0.05, suz: 700 }); N(47, 0.1, 0.14, { tip: 'square', ses: 0.05, suz: 700 }); },
      onar: () => [76, 83, 88].forEach((n, i) => N(n, i * 0.05, 0.16, { tip: 'triangle', ses: 0.16 })),
      kombo: () => { const n = 70 + Math.min(k, 10) * 2; N(n, 0, 0.1, { tip: 'triangle', ses: 0.2 }); N(n + 7, 0.06, 0.18, { tip: 'triangle', ses: 0.2 }); },
      kombosuz: () => this.nota(300, t, 0.25, { tip: 'triangle', ses: 0.12, kay: 0.5 }),
      kalkan: () => { this.nota(420, t, 0.4, { ses: 0.2, kay: 2 }); this.hisirti(t, 0.2, 0.2, 1800, 700); },
      takla: () => this.hisirti(t, 0.32, 0.26, 500, 1500),
      kayma: () => this.hisirti(t, 0.6, 0.3, 2400, 1300),
      bitti: () => { [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => N(n, i * 0.09, 0.55, { tip: 'triangle', ses: 0.24 })); [60, 67, 72, 76].forEach((n) => N(n, 0.7, 1.6, { tip: 'triangle', ses: 0.13 })); },
    })[ad]?.();
  }
  muzik() { // kendiliginden uyenen sakin ezgi
    if (document.hidden || this.ayar.muzik === 0) { this.sonraki = this.ctx.currentTime + 0.2; return; }
    while (this.sonraki < this.ctx.currentTime + 0.35) {
      const d = DIZI[this.bolge] || DIZI.merkez, k = KOK[this.bolge] || 57, v = this.vurus++, t = this.sonraki, c = this.mz, olcu = Math.floor(v / 16) % 4, bas = [0, 5, 7, 5][olcu];
      if (v % 16 === 0) [0, 7, 12].forEach((n) => this.nota(hz(k - 12 + bas + n), t, 4.2, { ses: 0.12, cikis: c, atak: 0.9, tip: 'triangle', suz: 700 }));
      if (v % 8 === 0) this.nota(hz(k - 24 + bas), t, 1.1, { ses: 0.28, cikis: c, atak: 0.02, tip: 'triangle', suz: 420 });
      if ([0, 3, 6, 10, 12].includes(v % 16) && Math.random() < 0.72) this.nota(hz(k + 12 + d[Math.floor(Math.random() * d.length)] + (Math.random() < 0.25 ? 12 : 0)), t, 0.75, { ses: 0.15, cikis: c, tip: 'sine' });
      this.sonraki += 0.24;
    }
  }
  // Istege bagli: cihazin kendi Turkce sesiyle okuma. Turkce ses yoksa sessiz kalir.
  oku(metin) {
    const s = globalThis.speechSynthesis; if (!s || !this.ayar.seslendir) return; s.cancel();
    const v = s.getVoices().find((q) => q.lang?.toLowerCase().startsWith('tr')); if (!v) return;
    const u = new SpeechSynthesisUtterance(metin); u.voice = v; u.lang = v.lang; u.volume = this.ayar.konusma; u.rate = 1.02; s.speak(u);
  }
  static turkceVar() { return !!globalThis.speechSynthesis?.getVoices().some((q) => q.lang?.toLowerCase().startsWith('tr')); }
  sus() { globalThis.speechSynthesis?.cancel(); }
}
