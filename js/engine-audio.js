"use strict";

/* =========================================================
   Synthèse du moteur (AudioWorklet) : simulation explosion par explosion
   - 6 cylindres (V6 turbo F1), 3 explosions par tour, chaque cylindre a sa propre force et un petit
     décalage d'allumage -> le grondement irrégulier d'un vrai moteur (demi-ordres)
   - chaque explosion excite des résonances (collecteur, échappement, carrosserie) + un souffle de combustion
   - tube d'échappement : ligne à retard avec réflexion (couleur "tuyau")
   - charge (gaz) : explosions fortes et claires ; lever de pied : explosions faibles, ratés et pétarades
   - coupure d'allumage aux passages de rapport, sifflement discret du turbo / MGU-H
   Le code de ENGINE_WORKLET est envoyé tel quel au thread audio (Blob) : il ne doit rien utiliser d'extérieur.
   ========================================================= */
function ENGINE_WORKLET() {
  const TAU = Math.PI * 2;

  // résonateur à 2 pôles (passe-bande), gain normalisé au pic
  class Res {
    constructor() { this.y1 = 0; this.y2 = 0; this.a1 = 0; this.a2 = 0; this.b0 = 0; }
    set(f, bw, sr) {
      const r = Math.exp(-Math.PI * bw / sr);
      this.a1 = 2 * r * Math.cos(TAU * f / sr);
      this.a2 = -r * r;
      this.b0 = (1 - r * r) * 0.5;
    }
    run(x) { const y = this.b0 * x + this.a1 * this.y1 + this.a2 * this.y2; this.y2 = this.y1; this.y1 = y; return y; }
  }

  class EngineProc extends AudioWorkletProcessor {
    static get parameterDescriptors() {
      return [
        { name: "rpm", defaultValue: 4000, minValue: 300, maxValue: 20000, automationRate: "k-rate" },
        { name: "load", defaultValue: 0, minValue: 0, maxValue: 1, automationRate: "k-rate" },
        { name: "gain", defaultValue: 0, minValue: 0, maxValue: 4, automationRate: "k-rate" },
        { name: "tone", defaultValue: 1, minValue: 0, maxValue: 1, automationRate: "k-rate" },   // 1 = tout près, 0 = loin / étouffé
        { name: "cut", defaultValue: 0, minValue: 0, maxValue: 1, automationRate: "k-rate" }     // coupure d'allumage
      ];
    }
    constructor(opts) {
      super();
      const o = (opts && opts.processorOptions) || {};
      let seed = o.seed || 12345;
      this.rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      this.cyl = 6;
      this.amp = []; this.off = [];
      for (let i = 0; i < this.cyl; i++) { this.amp.push(0.82 + 0.36 * this.rnd()); this.off.push((this.rnd() - 0.5) * 0.035); }
      this.pos = 0;                 // position dans le cycle moteur (1 cycle = 2 tours)
      this.k = 0;                   // prochaine explosion (numéro)
      this.rCol = new Res();        // collecteur / échappement (grave)
      this.rMid = new Res();        // corps du son
      this.rHi = new Res();         // rugosité (aigus de combustion)
      this.rBody = new Res();       // vibration de la coque (très grave)
      this.pipe = new Float32Array(2048); this.w = 0;
      this.nEnv = 0;                // enveloppe du souffle de combustion
      this.lp = 0; this.lp2 = 0; this.dcX = 0; this.dcY = 0;
      this.tPh = 0;                 // phase du turbo
      this.smoothLoad = 0;
    }
    fireTime(k) { const c = Math.floor(k / this.cyl), i = k % this.cyl; return c + i / this.cyl + this.off[i]; }
    process(inputs, outputs, p) {
      const out = outputs[0][0];
      if (!out) return true;
      const sr = sampleRate;
      const rpm = p.rpm[0], gain = p.gain[0], tone = p.tone[0], cut = p.cut[0];
      const load = p.load[0];
      if (gain <= 0.0005) { out.fill(0); this.pos += rpm / 120 * out.length / sr; while (this.fireTime(this.k) < this.pos) this.k++; return true; }
      // résonances qui suivent un peu le régime et la charge
      this.rCol.set(105 + rpm * 0.006, 70, sr);
      this.rMid.set(380 + rpm * 0.03 + load * 120, 260, sr);
      this.rHi.set(1300 + load * 700 + rpm * 0.05, 900, sr);
      this.rBody.set(48, 30, sr);
      const dl = Math.max(8, Math.min(2000, Math.round(sr * (0.0042 - rpm * 0.00000012))));   // tube d'échappement
      const lpA = 1 - Math.exp(-TAU * (500 + tone * tone * 4200 + load * 900) / sr);
      const inc = rpm / 120 / sr;
      const overrun = load < 0.08 && rpm > 6500;
      for (let n = 0; n < out.length; n++) {
        this.smoothLoad += (load - this.smoothLoad) * 0.002;
        const L = this.smoothLoad;
        this.pos += inc;
        let x = 0;
        while (this.fireTime(this.k) <= this.pos) {
          const i = this.k % this.cyl;
          this.k++;
          if (cut > 0.5 && this.rnd() < 0.85) continue;                     // allumage coupé
          let a = this.amp[i] * (0.28 + 0.72 * L) * (0.9 + 0.2 * this.rnd());
          if (overrun) {
            if (this.rnd() < 0.18) continue;                                // raté
            if (this.rnd() < 0.012) { a = 2.2 + this.rnd(); this.nEnv = Math.max(this.nEnv, 1.4); }   // pétarade
            else a *= 0.45;
          }
          x += a;
          this.nEnv = Math.max(this.nEnv, (0.25 + 0.75 * L) * a);
        }
        if (this.pos > 1e6) { const c = Math.floor(this.pos); this.pos -= c; this.k -= c * this.cyl; }
        // souffle de combustion (bruit qui retombe vite après chaque explosion)
        const noise = (this.rnd() * 2 - 1) * this.nEnv;
        this.nEnv *= 0.9965;
        const ex = x * 9 + noise * 0.9;
        let y = this.rCol.run(ex) * 1.0 + this.rMid.run(ex) * (0.55 + 0.35 * L) + this.rHi.run(noise * 2 + x * 3) * (0.12 + 0.3 * L) + this.rBody.run(x * 12) * 0.5;
        // tube d'échappement : réflexion inversée en bout de tuyau
        const r = (this.w - dl + this.pipe.length) % this.pipe.length;
        const yp = y - 0.42 * this.pipe[r];
        this.pipe[this.w] = yp; this.w = (this.w + 1) % this.pipe.length;
        y = yp;
        // sifflement très discret du turbo / MGU-H
        this.tPh += TAU * (900 + rpm * 0.16) / sr;
        if (this.tPh > TAU) this.tPh -= TAU;
        y += Math.sin(this.tPh) * 0.004 * L * tone;
        // étouffement (distance) + coupe-continu + saturation douce
        this.lp += (y - this.lp) * lpA;
        this.lp2 += (this.lp - this.lp2) * lpA;
        const v = this.lp2;
        this.dcY = v - this.dcX + 0.995 * this.dcY; this.dcX = v;
        out[n] = Math.tanh(this.dcY * gain * 1.6) * 0.8;
      }
      for (let c = 1; c < outputs[0].length; c++) outputs[0][c].set(out);
      return true;
    }
  }
  registerProcessor("f1-engine", EngineProc);
}
