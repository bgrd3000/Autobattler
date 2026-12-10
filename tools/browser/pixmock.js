/* Minimaler PIXI-Ersatz zum Testen ohne Netz: zeichnet Sprites und einfache Graphics auf eine 2D-Zeichenfläche. */
(function () {
  class P2 {
    constructor(x = 0, y = 0) {
      this.x = x;
      this.y = y;
    }
    set(x, y) {
      this.x = x;
      this.y = y === undefined ? x : y;
    }
  }
  class Container {
    set(x, y) {
      this.x = x;
      this.y = y === undefined ? x : y;
    }
    constructor() {
      this.children = [];
      this.x = 0;
      this.y = 0;
      this.rotation = 0;
      this.alpha = 1;
      this.visible = true;
      this.scale = new P2(1, 1);
      this.position = this;
      this.pivot = new P2(0, 0);
      this.skew = new P2(0, 0);
      this.parent = null;
    }
    addChild(...c) {
      c.forEach(k => {
        k.parent = this;
        this.children.push(k);
      });
      return c[0];
    }
    addChildAt(c, i) {
      c.parent = this;
      this.children.splice(i, 0, c);
      return c;
    }
    getChildIndex(c) {
      return this.children.indexOf(c);
    }
    removeChild(c) {
      this.children = this.children.filter(k => k !== c);
      if (c) c.parent = null;
      return c;
    }
    removeChildren() {
      const r = this.children;
      this.children = [];
      return r;
    }
    destroy() {
      if (this.parent) this.parent.children = this.parent.children.filter(k => k !== this);
      this.dead = true;
    }
  }
  class Rectangle {
    constructor(x, y, w, h) {
      Object.assign(this, { x, y, width: w, height: h });
    }
  }
  class Texture {
    constructor(src) {
      if (src && src.source) {
        /* new Texture({source, frame}) */
        this.src = src.source.res;
        this.frame = src.frame;
        this.width = src.frame ? src.frame.width : this.src.width;
        this.height = src.frame ? src.frame.height : this.src.height;
      } else {
        this.src = src;
        this.width = src.width || 1;
        this.height = src.height || 1;
      }
      this.source = { res: this.src, update() {} };
    }
    static from(src) {
      return new Texture(src);
    }
    destroy() {}
  }
  class Sprite extends Container {
    constructor(t) {
      super();
      this.texture = t;
      this.anchor = new P2(0, 0);
      this.tint = 0xffffff;
      this.blendMode = 'normal';
    }
    get width() {
      return Math.abs(this.scale.x) * (this.texture ? this.texture.width : 1);
    }
    set width(v) {
      this.scale.x = v / (this.texture ? this.texture.width : 1);
    }
    get height() {
      return Math.abs(this.scale.y) * (this.texture ? this.texture.height : 1);
    }
    set height(v) {
      this.scale.y = v / (this.texture ? this.texture.height : 1);
    }
  }
  class Graphics extends Container {
    constructor() {
      super();
      this.cmd = [];
    }
    clear() {
      this.cmd = [];
      return this;
    }
    rect(x, y, w, h) {
      this.cmd.push(['rect', x, y, w, h]);
      return this;
    }
    ellipse(x, y, a, b) {
      this.cmd.push(['ell', x, y, a, b]);
      return this;
    }
    circle(x, y, r) {
      this.cmd.push(['ell', x, y, r, r]);
      return this;
    }
    poly(p) {
      this.cmd.push(['poly', p]);
      return this;
    }
    fill(o) {
      this.cmd.push(['fill', o]);
      return this;
    }
    stroke(o) {
      this.cmd.push(['stroke', o]);
      return this;
    }
  }
  const hex = (n, a) => `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  function draw(g, o, A) {
    if (!o.visible || o.dead) return;
    const a = A * o.alpha;
    if (a <= 0) return;
    g.save();
    g.translate(o.x, o.y);
    g.rotate(o.rotation);
    if (o.skew && o.skew.x) g.transform(1, 0, Math.tan(o.skew.x), 1, 0, 0);
    g.scale(o.scale.x, o.scale.y);
    if (o instanceof Sprite && o.texture && o.texture.src) {
      const t = o.texture;
      g.globalAlpha = a;
      g.globalCompositeOperation = o.blendMode === 'add' ? 'lighter' : 'source-over';
      try {
        let src = t.src,
          fr = t.frame || { x: 0, y: 0, width: t.width, height: t.height };
        if (o.tint !== 0xffffff && o.tint != null) {
          /* Färbung wie Pixi: Bild × Farbe, Alpha des Bildes bleibt */
          const c = (Graphics.tc = Graphics.tc || document.createElement('canvas')),
            x = c.getContext('2d');
          c.width = fr.width;
          c.height = fr.height;
          x.globalCompositeOperation = 'source-over';
          x.drawImage(src, fr.x, fr.y, fr.width, fr.height, 0, 0, fr.width, fr.height);
          x.globalCompositeOperation = 'multiply';
          x.fillStyle = hex(o.tint, 1);
          x.fillRect(0, 0, fr.width, fr.height);
          x.globalCompositeOperation = 'destination-in';
          x.drawImage(src, fr.x, fr.y, fr.width, fr.height, 0, 0, fr.width, fr.height);
          src = c;
          fr = { x: 0, y: 0, width: c.width, height: c.height };
        }
        g.drawImage(src, fr.x, fr.y, fr.width, fr.height, -o.anchor.x * t.width, -o.anchor.y * t.height, t.width, t.height);
      } catch (e) {}
      g.globalCompositeOperation = 'source-over';
    }
    if (o instanceof Graphics) {
      let last = null;
      for (const c of o.cmd) {
        if (c[0] === 'rect' || c[0] === 'ell' || c[0] === 'poly') last = c;
        else if (last) {
          g.beginPath();
          if (last[0] === 'poly') {
            const P = last[1];
            g.moveTo(P[0], P[1]);
            for (let i = 2; i < P.length; i += 2) g.lineTo(P[i], P[i + 1]);
            g.closePath();
          } else if (last[0] === 'rect') g.rect(last[1], last[2], last[3], last[4]);
          else g.ellipse(last[1], last[2], last[3], last[4], 0, 0, 7);
          const op = c[1] || {};
          g.globalAlpha = a * (op.alpha == null ? 1 : op.alpha);
          if (c[0] === 'fill') {
            g.fillStyle = hex(op.color || 0, 1);
            g.fill();
          } else {
            g.strokeStyle = hex(op.color || 0, 1);
            g.lineWidth = op.width || 1;
            g.stroke();
          }
        }
      }
    }
    for (const k of o.children) draw(g, k, a);
    g.restore();
  }
  class Application {
    async init(o) {
      this.canvas = document.createElement('canvas');
      this.stage = new Container();
      this.fns = [];
      this.ticker = { maxFPS: 60, add: f => this.fns.push(f) };
      this.renderer = { name: 'mock2d' };
      this.box = o.resizeTo;
      this.screen = { width: 100, height: 100 };
      this.resize();
      const loop = () => {
        const t = { deltaMS: 16 };
        this.fns.forEach(f => f(t));
        this.render();
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
    resize() {
      const b = this.box.getBoundingClientRect();
      this.screen = { width: b.width, height: b.height };
      this.canvas.width = b.width * 2;
      this.canvas.height = b.height * 2;
      this.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    }
    render() {
      const g = this.canvas.getContext('2d');
      g.setTransform(2, 0, 0, 2, 0, 0);
      g.clearRect(0, 0, this.screen.width, this.screen.height);
      draw(g, this.stage, 1);
    }
  }
  class Color {
    constructor(c) {
      this.c = c;
    }
    toNumber() {
      return parseInt(String(this.c).replace('#', '').slice(0, 6), 16) || 0;
    }
  }
  window.PIXI = { Application, Container, Sprite, Graphics, Texture, Color, Rectangle, VERSION: 'mock' };
})();
