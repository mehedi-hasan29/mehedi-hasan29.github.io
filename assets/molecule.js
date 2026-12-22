/* STF-DBTS in 3D, drawn on a plain canvas with no library.
   For display only. Coordinates are rounded to 0.1 angstrom.
   Hydrogens are left out. Each atom is [element, group, x, y, z].
   Groups: 0 fluorene and N-phenyl, 1 acridine donor, 2 DBTS acceptor. */
var STF = {"a":[[6,0,-6.0,0.1,0.5],[6,0,-6.3,1.4,0.5],[6,0,-5.4,2.4,0.2],[6,0,-4.0,2.1,0.1],[6,0,-3.7,0.8,0.1],[6,0,-4.6,-0.2,0.3],[6,0,-3.9,-1.6,0.3],[6,0,-4.5,-2.8,0.5],[6,0,-2.6,-1.4,0.1],[6,0,-3.6,-3.9,0.4],[6,0,-2.2,-3.7,0.1],[6,0,-1.7,-2.4,0.0],[6,1,-2.3,0.1,-0.0],[6,1,-1.4,0.6,1.1],[6,1,-1.6,0.4,-1.4],[6,1,-0.2,1.4,0.9],[6,1,-0.5,1.2,-1.5],[6,1,0.0,1.4,-2.8],[6,1,0.6,1.8,2.0],[6,1,0.2,1.4,3.3],[6,1,-1.0,0.7,3.6],[6,1,-1.8,0.3,2.5],[6,1,-0.6,0.9,-3.9],[6,1,-1.8,0.2,-3.8],[6,1,-2.3,-0.0,-2.5],[7,1,0.2,1.7,-0.4],[6,0,1.4,2.5,-0.6],[6,0,1.4,3.8,-0.4],[6,0,2.6,1.8,-0.8],[6,0,2.5,4.6,-0.6],[6,0,3.8,2.5,-1.0],[6,0,3.7,3.9,-0.9],[6,2,-0.3,-2.3,-0.3],[6,2,0.6,-1.8,0.7],[6,2,0.2,-2.5,-1.6],[6,2,2.0,-1.7,0.4],[6,2,1.6,-2.4,-1.9],[6,2,2.4,-2.0,-0.9],[6,2,5.5,-0.7,1.3],[6,2,5.4,-0.2,2.6],[6,2,4.1,-0.2,3.2],[6,2,4.3,-1.1,0.6],[6,2,3.0,-0.7,2.6],[6,2,3.1,-1.2,1.3],[16,2,4.2,-1.7,-1.0],[8,2,4.9,-3.0,-1.2],[8,2,4.5,-0.7,-2.0]],"b":[[0,1],[0,5],[1,2],[2,3],[3,4],[4,5],[4,12],[5,6],[6,7],[6,8],[7,9],[8,11],[8,12],[9,10],[10,11],[11,32],[12,13],[12,14],[13,15],[13,21],[14,16],[14,24],[15,18],[15,25],[16,17],[16,25],[17,22],[18,19],[19,20],[20,21],[22,23],[23,24],[25,26],[26,27],[26,28],[27,29],[28,30],[29,31],[30,31],[32,33],[32,34],[33,35],[34,36],[35,37],[35,43],[36,37],[37,44],[38,39],[38,41],[39,40],[40,42],[41,43],[41,44],[42,43],[44,45],[44,46]],"axis":[11,32],"ringD":[14,16,17,22,23,24],"ringA":[32,33,34,35,36,37],"basis":[[0.539,-0.6792,0.4982],[0.7902,0.2029,-0.5783],[0.2917,0.7054,0.646]]};

function Molecule(canvas, opt) {
  opt = opt || {};
  var ctx = canvas.getContext('2d');
  var COL = [[176, 182, 190], [104, 178, 255], [255, 150, 92]];
  var BG = opt.bg || [14, 15, 17];
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var yaw = opt.yaw || 0, pitch = opt.pitch || 0, turn = 0, turnTo = 0;
  var vel = still ? 0 : (opt.spin || 0), drag = null, W = 0, H = 0, D = 1, seen = true, queued = false;
  var self = this;

  // orient the structure: donor to acceptor along x, fluorene below
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  var base = STF.a.map(function (a) {
    var v = [a[2], a[3], a[4]];
    return [dot(v, STF.basis[0]), dot(v, STF.basis[1]), dot(v, STF.basis[2])];
  });

  // turn the acceptor group about the fluorene to DBTS bond
  function posed() {
    if (!turn) return base;
    var o = base[STF.axis[0]], e = base[STF.axis[1]];
    var k = [e[0] - o[0], e[1] - o[1], e[2] - o[2]], n = Math.sqrt(dot(k, k));
    k = [k[0] / n, k[1] / n, k[2] / n];
    var c = Math.cos(turn), s = Math.sin(turn);
    return base.map(function (p, i) {
      if (STF.a[i][1] !== 2) return p;
      var v = [p[0] - o[0], p[1] - o[1], p[2] - o[2]], d = dot(k, v) * (1 - c);
      var x = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]];
      return [0, 1, 2].map(function (j) { return o[j] + v[j] * c + x[j] * s + k[j] * d; });
    });
  }
  function mix(c, t, m) {
    return 'rgb(' + c.map(function (v, i) { return Math.round((v + (t[i] - v) * m)); }).join(',') + ')';
  }
  function mean(P, ids) {
    var r = [0, 0, 0];
    ids.forEach(function (i) { r[0] += P[i][0] / ids.length; r[1] += P[i][1] / ids.length; r[2] += P[i][2] / ids.length; });
    return r;
  }

  function draw() {
    if (!W) return;
    ctx.setTransform(D, 0, 0, D, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var scale = Math.min(W / (opt.spanX || 14.5), H / (opt.spanY || 13)), cam = 30;
    var ox = W * (opt.cx || .5), oy = H * (opt.cy || .5);
    var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    function proj(p) {
      var x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy;
      var y = p[1] * cp - z * sp, zz = p[1] * sp + z * cp;
      var f = cam / (cam - zz) * scale;
      return [ox + x * f, oy - y * f, zz, f];
    }
    var pose = posed(), P = pose.map(proj), items = [];
    var fog = function (z) { return Math.max(0, Math.min(.55, .14 - z * .05)); };

    STF.b.forEach(function (b) {
      var p = P[b[0]], q = P[b[1]];
      function at(t) { return p.map(function (v, i) { return v + (q[i] - v) * t; }); }
      // start each stick just under the surface of its atom
      var s0 = STF.a[b[0]][0] === 16 ? .22 : .13, s1 = STF.a[b[1]][0] === 16 ? .22 : .13;
      if (STF.a[b[0]][1] === STF.a[b[1]][1]) { items.push([(p[2] + q[2]) / 2, 'b', at(s0), at(1 - s1), STF.a[b[0]][1]]); return; }
      items.push([p[2] * .75 + q[2] * .25, 'b', at(s0), at(.505), STF.a[b[0]][1]]);
      items.push([q[2] * .75 + p[2] * .25, 'b', at(1 - s1), at(.495), STF.a[b[1]][1]]);
    });
    P.forEach(function (p, i) { items.push([p[2], 'a', p, STF.a[i]]); });
    items.sort(function (a, b) { return a[0] - b[0]; });

    items.forEach(function (t) {
      var g, r;
      if (t[1] === 'b') {
        var a = t[2], b = t[3], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
        r = .135 * a[3];
        var nx = -dy / L * r, ny = dx / L * r;
        if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }   // light from above
        var c = COL[t[4]], f = fog(t[0]);
        g = ctx.createLinearGradient(a[0] + nx, a[1] + ny, a[0] - nx, a[1] - ny);
        g.addColorStop(0, mix(mix3(c, .12), BG, f));
        g.addColorStop(.32, mix(mix3(c, .34), BG, f));
        g.addColorStop(1, mix(mix3(c, -.62), BG, f));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(a[0] + nx, a[1] + ny); ctx.lineTo(b[0] + nx, b[1] + ny);
        ctx.lineTo(b[0] - nx, b[1] - ny); ctx.lineTo(a[0] - nx, a[1] - ny);
        ctx.fill();
      } else {
        var p = t[2], el = t[3][0], cc = el === 8 ? [255, 92, 92] : el === 7 ? [150, 160, 255] : el === 16 ? [255, 214, 96] : COL[t[3][1]];
        r = (el === 6 ? .27 : el === 16 ? .42 : .33) * p[3];
        var fo = fog(p[2]);
        g = ctx.createRadialGradient(p[0] - r * .32, p[1] - r * .42, r * .06, p[0], p[1], r);
        g.addColorStop(0, mix(mix3(cc, .72), BG, fo));
        g.addColorStop(.38, mix(cc, BG, fo));
        g.addColorStop(1, mix(mix3(cc, -.68), BG, fo));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 6.2832); ctx.fill();
      }
    });

    if (opt.measure) {
      var u = proj(mean(pose, STF.ringD)), v = proj(mean(pose, STF.ringA));
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.5; ctx.setLineDash([2, 5]); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(u[0], u[1]); ctx.lineTo(v[0], v[1]); ctx.stroke(); ctx.setLineDash([]);
      [u, v].forEach(function (k) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(k[0], k[1], 3, 0, 6.2832); ctx.fill(); });
    }
    if (opt.onframe) opt.onframe({ donor: proj(mean(pose, STF.ringD)), acceptor: proj(mean(pose, STF.ringA)) });
  }
  function mix3(c, a) { return c.map(function (v) { return a > 0 ? v + (255 - v) * a : v * (1 + a); }); }

  function tick() {
    queued = false;
    var moving = false;
    if (!drag && Math.abs(vel) > .00002) { yaw += vel; moving = true; if (!opt.spin || self.touched) vel *= .95; }
    if (Math.abs(turnTo - turn) > .0005) { turn += (turnTo - turn) * (still ? 1 : .09); moving = true; } else turn = turnTo;
    draw();
    if ((moving || drag) && seen) ask();
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(tick); } }

  function size() {
    var r = canvas.getBoundingClientRect();
    W = r.width; H = r.height; D = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * D); canvas.height = Math.round(H * D); draw();
  }
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) ask(); }).observe(canvas);

  canvas.addEventListener('pointerdown', function (e) { drag = [e.clientX, e.clientY]; self.touched = true; vel = 0; canvas.setPointerCapture(e.pointerId); ask(); });
  canvas.addEventListener('pointermove', function (e) {
    if (!drag) return;
    vel = (e.clientX - drag[0]) * .008; yaw += vel;
    pitch = Math.max(-1.3, Math.min(1.3, pitch + (e.clientY - drag[1]) * .006));
    drag = [e.clientX, e.clientY];
  });
  ['pointerup', 'pointercancel'].forEach(function (n) { canvas.addEventListener(n, function () { drag = null; if (still) vel = 0; ask(); }); });
  canvas.addEventListener('keydown', function (e) {
    var k = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }[e.key];
    if (!k) return;
    e.preventDefault(); self.touched = true; vel = 0; yaw += k[0]; pitch += k[1]; ask();
  });
  this.turnTo = function (deg) { turnTo = deg * Math.PI / 180; ask(); };
  this.redraw = draw;
}
