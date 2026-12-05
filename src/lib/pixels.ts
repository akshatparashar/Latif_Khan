// A photograph drawn as a field of square pixels.
// Each cell samples the real picture (cover-fitted around a focus point), so the
// field always reads as the photograph, only coarser. Ripples travel outward from
// a point: cells on the ring are pushed out and lit; a "carry" ripple also clears
// every cell behind it, which is how the preloader hands over to the page.

export interface Ripple {
  x: number; y: number;      // canvas px (css)
  t0: number;                // ms
  amp: number;               // displacement in px at the crest
  speed: number;             // px per ms
  width: number;             // crest half-width in px
  life: number;              // ms
  carry?: boolean;           // clear cells the crest has passed
}

export interface Frame { img: HTMLImageElement; focus: [number, number] }

const loadImg = (src: string) => new Promise<HTMLImageElement>((res, rej) => {
  const i = new Image();
  i.decoding = 'async';
  i.onload = () => res(i);
  i.onerror = rej;
  i.src = src;
});
export { loadImg };

export class PixelField {
  private g: CanvasRenderingContext2D;
  private w = 0; private h = 0; private dpr = 1;
  private cols = 0; private rows = 0;
  private frames: Frame[] = [];
  private samples: Uint8ClampedArray[] = [];
  private bases: HTMLCanvasElement[] = [];   // the same pixels as a tiny image, for the ground under moving cells
  private noise = new Float32Array(0);
  private born = new Float32Array(0);       // per cell: when it first appears (ms)
  ripples: Ripple[] = [];
  cell: number;
  gap: number;
  frame = 0;
  shake = { x: 0, y: 0 };
  flash = 0;                                // 0..1 warm light over the whole field
  cleared = false;                          // a carry ripple has swept every cell away
  bornAt = 0; bornSpread = 900;             // cells assemble over this window

  constructor(private canvas: HTMLCanvasElement, cell = 10, gap = 1) {
    this.g = canvas.getContext('2d', { alpha: true })!;
    this.cell = cell; this.gap = gap;
  }

  setFrames(frames: Frame[]) { this.frames = frames; this.resample(); }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = r.width; this.h = r.height;
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.resample();
  }

  setCell(cell: number) { if (cell !== this.cell) { this.cell = cell; this.resample(); } }

  /** Map a point of frame 0 (0..1 in image space) to canvas px. */
  toCanvas(nx: number, ny: number, f = 0): [number, number] {
    const fr = this.frames[f];
    if (!fr) return [this.w / 2, this.h / 2];
    const { s, ox, oy } = this.fit(fr);
    return [ox + nx * fr.img.naturalWidth * s, oy + ny * fr.img.naturalHeight * s];
  }

  get size() { return { w: this.w, h: this.h }; }

  private fit(fr: Frame) {
    const iw = fr.img.naturalWidth, ih = fr.img.naturalHeight;
    const s = Math.max(this.w / iw, this.h / ih);
    const dw = iw * s, dh = ih * s;
    const ox = Math.min(0, Math.max(this.w - dw, this.w / 2 - fr.focus[0] * dw));
    const oy = Math.min(0, Math.max(this.h - dh, this.h / 2 - fr.focus[1] * dh));
    return { s, ox, oy, dw, dh };
  }

  private resample() {
    if (!this.w || !this.frames.length) return;
    this.cols = Math.ceil(this.w / this.cell);
    this.rows = Math.ceil(this.h / this.cell);
    const n = this.cols * this.rows;
    const off = document.createElement('canvas');
    off.width = this.cols; off.height = this.rows;
    const og = off.getContext('2d', { willReadFrequently: true })!;
    og.imageSmoothingQuality = 'high';
    this.samples = this.frames.map((fr) => {
      const { ox, oy, dw, dh } = this.fit(fr);
      const k = this.cols / this.w;
      og.clearRect(0, 0, this.cols, this.rows);
      og.drawImage(fr.img, ox * k, oy * k, dw * k, dh * k);
      const base = document.createElement('canvas');
      base.width = this.cols; base.height = this.rows;
      base.getContext('2d')!.drawImage(off, 0, 0);
      return Object.assign(og.getImageData(0, 0, this.cols, this.rows).data, { base });
    });
    this.bases = this.samples.map((s) => (s as unknown as { base: HTMLCanvasElement }).base);
    if (this.noise.length !== n) {
      this.noise = new Float32Array(n);
      this.born = new Float32Array(n);
      for (let i = 0; i < n; i++) { this.noise[i] = Math.random(); this.born[i] = Math.random(); }
    }
  }

  draw(now: number) {
    const { g, cols, rows, cell, dpr } = this;
    const data = this.samples[this.frame];
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, this.w, this.h);
    if (!data || this.cleared) return;
    for (const r of this.ripples) if (r.carry && now - r.t0 >= r.life) this.cleared = true;
    if (this.cleared) return;
    this.ripples = this.ripples.filter((r) => now - r.t0 < r.life);
    const rip = this.ripples;
    const size = cell;
    const fl = this.flash;
    // where cells move apart, show the picture dimmed beneath instead of black cracks
    if (rip.length && !rip.some((r) => r.carry) && this.bases[this.frame]) {
      g.imageSmoothingEnabled = false;
      g.drawImage(this.bases[this.frame], 0, 0, cols * cell, rows * cell);
      g.fillStyle = 'rgba(16, 12, 10, 0.18)';
      g.fillRect(0, 0, this.w, this.h);
    }
    const assembling = now - this.bornAt < this.bornSpread + 200;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        let cx = x * cell + cell / 2, cy = y * cell + cell / 2;
        let lift = 0, gone = false, push = 0;

        if (assembling) {
          const a = (now - this.bornAt - this.born[i] * this.bornSpread) / 160;
          if (a <= 0) continue;
          if (a < 1) lift -= (1 - a) * 0.6;
        }

        for (let k = 0; k < rip.length; k++) {
          const r = rip[k];
          const t = now - r.t0;
          const dx = cx - r.x, dy = cy - r.y;
          const d = Math.sqrt(dx * dx + dy * dy) || 1;
          const front = r.speed * t;
          const delta = d - front;
          const fade = 1 - t / r.life;
          if (r.carry && delta < -r.width * (0.6 + this.noise[i] * 1.6)) { gone = true; break; }
          const env = Math.exp(-(delta * delta) / (2 * r.width * r.width)) * fade;
          if (env < 0.01) continue;
          push += env * r.amp;
          lift += env * (r.carry ? 0.9 : 0.55);
          cx += (dx / d) * env * r.amp;
          cy += (dy / d) * env * r.amp;
        }
        if (gone) continue;

        const p = i * 4;
        let R = data[p], G = data[p + 1], B = data[p + 2];
        const a = data[p + 3] / 255;
        if (a < 0.05) continue;
        const L = Math.max(-1, Math.min(1, lift + fl));
        if (L > 0) { R += (255 - R) * L; G += (226 - G) * L * 0.92; B += (170 - B) * L * 0.7; }
        else if (L < 0) { R *= 1 + L; G *= 1 + L; B *= 1 + L; }
        g.fillStyle = `rgb(${R | 0},${G | 0},${B | 0})`;
        g.fillRect(Math.round(cx - size / 2 + this.shake.x), Math.round(cy - size / 2 + this.shake.y), size, size);
      }
    }
    if (this.gap > 0 && !rip.length) {
      g.fillStyle = 'rgba(16, 12, 10, 0.16)';
      for (let x = 1; x < cols; x++) g.fillRect(x * cell + this.shake.x, 0, 1, this.h);
      for (let y = 1; y < rows; y++) g.fillRect(0, y * cell + this.shake.y, this.w, 1);
    }
  }
}
