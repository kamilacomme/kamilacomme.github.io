/* FIRST SCREEN: six liquid drops, all of them windows into one film of the projects. They stick together and part. Carried over from the mock
   as it is (home/blocks/hero/block.js, cd98613). The drop takes the middle row of the block (.goutte) on every screen: change a distance in the
   tokens and it stands right by itself; there are no coordinates for a phone or a tablet. Without WebGL the texts stay. */
kcPage.block('.b-hero', (root, T) => {
  // WHERE THE DROPS ARE: [sideways, up and down, size] from the middle, in shares of the place; the first is the large one
  const PLACES = [[0, -.02, .41], [-.38, 0, .165], [.38, -.04, .165], [-.52, -.13, .065], [.52, -.13, .065], [-.13, -.36, .08]], ZOOM = 2;      // ZOOM: how large the film is seen through a drop
  // GAMES WITH THE CURSOR, mouse only: STICK how far a drop stretches (in radii, then it tears off), CUT how sharp a stroke knocks off a spray (screens per second)
  const STICK = 2.3, CUT = 1.5, split = .7;                       // split: the second at which the large drop parts into six
  const cv = root.querySelector('canvas'), gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }), still = new Image(), role = root.querySelector('.role span'), roles = JSON.parse(cv.dataset.roles);
  if (!gl) return;
  // the film of all the projects: letters and the picture first, the video a little later
  const film = Object.assign(document.createElement('video'), { poster: cv.dataset.poster, muted: true, loop: true, playsInline: true, preload: 'auto', autoplay: !T.calm }); film.setAttribute('playsinline', '');
  setTimeout(() => { film.src = T.src(cv); }, T.ms('--motion-home-film-wait'));
  // the profession of the project that is in the drop now: the new one comes up from below
  const metier = () => { const m = roles[Math.min(roles.length - 1, Math.floor(film.currentTime / film.duration * roles.length))]; if (!m || role.textContent === m) return; role.textContent = m; role.classList.remove('entre'); void role.offsetWidth; role.classList.add('entre'); };
  const N = T.fine ? 11 : 6;                                                                               // 6 drops; with a mouse also a tail after the cursor and 4 sprays
  const VS = `#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`, FS = `#version 300 es
precision highp float;out vec4 o;uniform vec2 R;uniform vec3 b[${N}];uniform vec4 s[6];uniform sampler2D V;uniform float time;uniform vec3 mid;
vec2 mir(vec2 u){return 1.-abs(mod(u,2.)-1.);}
vec3 cell(vec2 u){return texture(V,clamp(mir(u),.004,.996)).rgb;}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);float f=0.,W=0.;vec2 g=vec2(0.);float w[6];
for(int i=0;i<${N};i++){vec2 d=p-b[i].xy,G=2.*d;float q=dot(d,d),r=b[i].z*b[i].z;
 // s = where a drop is stretched to (cos, sin), how much, and the shiver of its surface
 if(i<6){float a=1.+s[i].z,al=dot(d,s[i].xy)/a;vec2 pe=vec2(-s[i].y,s[i].x);float pp=dot(d,pe)*sqrt(a);float c=d.x/sqrt(q+1.);r*=1.+s[i].w*(cos(time*17.)*(2.*c*c-1.)+.6*sin(time*23.)*(4.*c*c*c-3.*c));q=al*al+pp*pp;G=2.*(al/a*s[i].xy+pp*sqrt(a)*pe);}
 q=max(q,1.);float k=r/q;f+=k*k;g-=2.*k*r*G/(q*q);if(i<6){w[i]=k*k*k*k;W+=w[i];}}
float fw=min(fwidth(f)*1.2,.5),al=smoothstep(1.-fw,1.+fw,f);if(al<=0.){o=vec4(0.);return;}
float e0=pow(1./max(f,1.),.25);vec2 n=-g/max(length(g),1e-9)*e0;float z=sqrt(max(0.,1.-e0*e0)),e=(1.-z)*.034;
vec3 c=vec3(0.);float A=0.;
for(int i=0;i<6;i++){float k=w[i]/max(W,1e-30);if(k<.03)continue;vec2 u=(p-n*(1.-z)*b[i].z*.75-mid.xy)/vec2(mid.z*1.78,mid.z)+.5;c+=k*vec3(cell(u-n*e).r,cell(u).g,cell(u+n*e).b);A+=k;}
c/=max(A,.001);

// a thin rainbow film at the edge, as on a soap bubble; the edge glows pink so that dark videos do not sink in the dark ground
float ed=pow(1.-z,2.2);vec3 ir=.5+.5*cos(6.2832*(vec3(0.,.33,.67)+ed*1.4+n.x*.35-n.y*.25+time*.05));c=mix(c,c*.55+ir*.6,ed*.75);c+=pow(max(0.,1.-dot(c,vec3(.333))),2.)*vec3(.99,.71,.96)*(.62*pow(1.-z,1.7)+.04);
vec3 M=vec3(n,z);float sp=pow(max(dot(M,normalize(vec3(-.5,-.7,.62))),0.),110.)+.3*pow(max(dot(M,normalize(vec3(.6,.6,.5))),0.),50.);o=vec4(c+sp,1.)*al;}`;
  const pr = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(pr, h); } gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const U = {}, u = n => U[n] ??= gl.getUniformLocation(pr, n), up = src => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); }; gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  still.onload = () => { if (film.readyState < 2) up(still); }; still.src = cv.dataset.poster;
  // sharpness: a good one first, on a weak computer it goes down by itself (tier 1, 2)
  const zone = root.querySelector('.goutte'); let D, W, H, home, cy, vue, tier = 0;
  const size = () => {
    D = Math.min([T.fine ? 1.5 : 1.25, 1, .7][tier], devicePixelRatio || 1); W = root.clientWidth; H = root.clientHeight; cv.width = W * D; cv.height = H * D; gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(u('R'), cv.width, cv.height);
    const d = Math.min(Math.max(zone.offsetHeight * T.px('--home-drop-size'), H * .2), W * .9), w = Math.min(W * .8, d * 1.46); cy = zone.offsetTop + zone.offsetHeight / 2; home = PLACES.map(([x, y, r]) => [W / 2 + x * w, cy + y * d, r * d]); vue = [W / 2, cy, d * ZOOM];
  }; size(); addEventListener('resize', size);
  let tick = 0;
  const drops = home.map(() => ({ x: W / 2, y: cy, vx: 0, vy: 0, r: 0, sx: 0, sy: 0, wob: 0 })), tail = { x: 0, y: 0, vx: 0, vy: 0, r: 0 }, spray = [0, 0, 0, 0].map(() => ({ x: -999, y: -999, vx: 0, vy: 0, r: 0, t: 9, to: 0 }));
  let gele = false, seen = true, last = 0, start = 0, mx = -1e4, my = -1e4, pmx = mx, pmy = my, held = -1, press = 0, texte = false, win = null, cool = 0, slow = 0;
  // the hand: a drop under the cursor can be taken, also where it lies under a text; a text next to it can still be selected
  const prend = () => held >= 0 && (!texte || Math.hypot(mx - drops[held].x, my - drops[held].y) < drops[held].r * 1.1);
  const mv = e => { const o = root.getBoundingClientRect(); mx = e.clientX - o.left; my = e.clientY - o.top; texte = !!e.target.closest('p'); }, out = () => { mx = my = -1e4; press = 0; }, dn = e => { if (e.button || e.target.closest('button')) return; mv(e); if (texte && !prend()) return; press = 1; }, burst = () => { if (!press) return; press = 0; drops.forEach((q, i) => { const a = i * 1.05 + .4; q.vx += Math.cos(a) * H * 1.6; q.vy += Math.sin(a) * H * 1.3; q.wob = .3; }); splash(drops[0], 0, -1, 4); };
  const splash = (from, dx, dy, n) => { for (let i = 0; i < n; i++) { const b = spray.reduce((a, c) => c.t > a.t ? c : a), k = (i - (n - 1) / 2) * .7, v = H * (.75 + .3 * Math.random()); Object.assign(b, { x: from.x + dx * from.r * .8, y: from.y + dy * from.r * .8, vx: (dx - dy * k) * v, vy: (dy + dx * k) * v, r: Math.max(H * .016, from.r * (.16 + .1 * Math.random())), t: 0, to: drops.indexOf(from) }); } };
  if (T.fine && !T.calm) { root.addEventListener('pointermove', mv); root.addEventListener('pointerleave', out); root.addEventListener('pointerdown', dn); root.addEventListener('mousedown', e => { if (!press) return; e.preventDefault(); getSelection().removeAllRanges(); }); addEventListener('pointerup', burst); }
  const spring = (q, x, y, k, c, dt) => { q.vx += ((x - q.x) * k - q.vx * c) * dt; q.vy += ((y - q.y) * k - q.vy * c) * dt; q.x += q.vx * dt; q.y += q.vy * dt; };
  const image = T.frames(film, up);

  // SAFETY NET: the film stopped (the browser did not start it or the loading broke): start it again after 2.5 seconds, the second time load it anew if it is not loading
  let ici = -1, fige = 0, essais = 0; const veille = gap => { const v = film; if (T.calm || !v.src) return; if (v.currentTime !== ici) { ici = v.currentTime; fige = 0; return; } if ((fige += Math.min(gap, .5)) < 2.5) return; fige = 0; if (++essais % 2 === 0 && v.networkState !== 2) v.load(); v.play().catch(() => {}); };
  const draw = time => {
    if (!T.calm) requestAnimationFrame(draw); if (!seen || gele) return; start ||= time; const t = T.calm ? 20 : (time - start) / 1000, gap = t - last || .016, dt = T.calm ? .016 : Math.min(.033, gap); last = t;
    // slow for three seconds in a row: less sharp
    if (t > 3 && gap < .3 && tier < 2) { slow = gap > .024 ? slow + gap : Math.max(0, slow - gap); if (slow > 3) { slow = 0; tier++; size(); } }
    const speed = pmx > -9e3 && mx > -9e3 ? Math.hypot(mx - pmx, my - pmy) / dt / H : 0, dirx = speed ? (mx - pmx) / (speed * dt * H) : 0, diry = speed ? (my - pmy) / (speed * dt * H) : 0, open = t > split + 1; pmx = mx; pmy = my; cool -= dt; if (press) press += dt;
    veille(gap); if (film.duration) metier();
    const gather = press > .16;                                                                                   // the button is held: all the drops into one
    if (held >= 0) { const q = drops[held]; if (mx < -9e3 || Math.hypot(mx - q.x, my - q.y) > q.r * STICK) { q.wob = .3; held = -1; } }        // torn off and shivering
    if (held < 0 && open && mx > -9e3 && !gather) { let best = 1.02; drops.forEach((q, i) => { const d = Math.hypot(mx - q.x, my - q.y) / q.r; if (d < best) { best = d; held = i; q.wob = Math.max(q.wob, .1); } }); }
    if (T.fine && open) { root.style.cursor = press ? 'grabbing' : prend() ? 'grab' : ''; if (held >= 0 && speed > CUT && cool < 0 && !gather) { cool = .45; splash(drops[held], dirx, diry, 2); drops[held].wob = .34; drops[held].vx += dirx * H * .5; drops[held].vy += diry * H * .5; } }

    drops.forEach((q, i) => {
      const [hx, hy, hr] = home[i], go = T.clamp((t - split - i * .07) / .3), d = vue[2] / ZOOM; let x = W / 2 + (hx - W / 2) * go, y = cy + (hy - cy) * go, k = 10, c = 4.2, r = hr;
      // every few seconds neighbouring drops visit each other and stick together
      const o = home[(i + 1) % 6], v = i ? Math.max(0, Math.sin(t * .42 + i * 2.1)) ** 6 * .55 * go : 0; x += (o[0] - hx) * v + d * (i ? .1 : .02) * go * Math.sin(t * .5 + i * 1.7); y += (o[1] - hy) * v + d * .08 * go * Math.sin(t * .63 + i * 2.3);      // the large one keeps to the middle
      let tx = q.vx / H * .35, ty = q.vy / H * .35;                                                                // stretches as it moves
      if (gather) { const a = i * 1.05 + t * 1.6; x = Math.max(H * .2, Math.min(W - H * .2, mx)) + Math.cos(a) * H * .06; y = Math.max(H * .2, Math.min(H * .8, my)) + Math.sin(a) * H * .06; k = 26; c = 7; }
      else if (held === i) { const dx = mx - q.x, dy = my - q.y; x += (mx - x) * .5; y += (my - y) * .5; k = 16; c = 6; tx = dx / q.r * .42; ty = dy / q.r * .42; r *= 1.12; }
      else if (held >= 0) { const dx = mx - q.x, dy = my - q.y, d = Math.hypot(dx, dy), p = Math.exp(-(d * d) / (H * H * .06)) * .3; x += dx * p; y += dy * p; }      // the neighbours feel the cursor too
      if (T.calm) { q.x = x; q.y = y; } else spring(q, x, y, k, c, dt);
      q.sx += (tx - q.sx) * Math.min(1, dt * 12); q.sy += (ty - q.sy) * Math.min(1, dt * 12); q.wob *= Math.exp(-dt * 2.6);
      const first = i === 0 && t < split, grow = first ? T.clamp(t / .3) : i ? go : 1; q.r += (r * grow - q.r) * (T.calm ? 1 : Math.min(1, dt * (first ? 14 : 5)));
    });
    // the tail follows the cursor like honey after a spoon
    const h = held >= 0 && !gather ? drops[held] : null; if (T.fine) { if (h) { if (tail.r < 2) { tail.x = h.x; tail.y = h.y; tail.vx = tail.vy = 0; } spring(tail, mx, my, 120, 16, dt); tail.r += (h.r * .4 - tail.r) * Math.min(1, dt * 9); tail.of = h; } else if (tail.r > .5 && tail.of) { spring(tail, tail.of.x, tail.of.y, 60, 9, dt); tail.r *= Math.exp(-dt * 5); }
      spray.forEach(b => { b.t += dt; if (b.r < .5) { b.r = 0; return; } const q = drops[b.to]; if (b.t < .4) { b.vx *= Math.exp(-dt * 3); b.vy *= Math.exp(-dt * 3); b.x += b.vx * dt; b.y += b.vy * dt; } else { spring(b, q.x, q.y, 22, 6, dt); if (Math.hypot(b.x - q.x, b.y - q.y) < q.r * .6) { b.r *= Math.exp(-dt * 9); if (b.r < 1.5) { b.r = 0; q.wob = Math.max(q.wob, .12); } } } }); }

    const B = [], S = []; let x0 = W, y0 = H, x1 = 0, y1 = 0; const put = (q, a = 0) => { B.push(q.x * D, q.y * D, Math.max(.01, q.r) * D); if (q.r > .5) { const m = q.r * (1.5 + a) + 4; x0 = Math.min(x0, q.x - m); y0 = Math.min(y0, q.y - m); x1 = Math.max(x1, q.x + m); y1 = Math.max(y1, q.y + m); } };
    drops.forEach(q => { const l = Math.hypot(q.sx, q.sy), a = Math.min(.75, l); put(q, a * 1.4); S.push(l ? q.sx / l : 1, l ? q.sy / l : 0, a, q.wob); }); if (T.fine) { put(tail); spray.forEach(b => put(b)); }
    gl.uniform3fv(u('b'), B); gl.uniform4fv(u('s'), S); gl.uniform1f(u('time'), t); { const c0 = drops[0], a = gather || t < split + .2 ? [c0.x, c0.y, vue[2]] : vue, e = T.calm || !win ? 1 : Math.min(1, dt * 5); win = win ? win.map((v, i) => v + (a[i] - v) * e) : a; gl.uniform3f(u('mid'), win[0] * D, win[1] * D, win[2] * D); } image();
    gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    // only the rectangle where there are drops now is drawn
    if (x1 > x0) { gl.enable(gl.SCISSOR_TEST); x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(W, x1); y1 = Math.min(H, y1); gl.scissor(x0 * D | 0, (H - y1) * D | 0, Math.max(0, x1 - x0) * D + 1 | 0, Math.max(0, y1 - y0) * D + 1 | 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    if (T.calm && tick++ < 40) setTimeout(() => requestAnimationFrame(draw), T.ms('--motion-home-calm'));
  };
  T.watch(root, film, on => seen = on); requestAnimationFrame(draw); const again = () => { if (T.calm) { tick = 39; requestAnimationFrame(draw); } }; addEventListener('resize', again);
  T.surPause(root, stop => { if (T.calm) return; gele = stop; stop ? film.pause() : film.play().catch(() => {}); });
});
