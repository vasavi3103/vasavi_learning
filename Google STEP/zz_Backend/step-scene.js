/* The roadmap's living landscape. It redraws the painted hero in WebGL so the pines, hair, flowers,
   clouds and trail move, then adds birds, fireflies, petals and shooting stars on a second canvas.
   The CSS background stays underneath: without WebGL, or with reduced motion, the painting is simply still.
   Pictures and movement maps come from scripts/build_step_scene.py. Positions use the 2022 x 778 artwork. */
(() => {
  "use strict";
  const hero = document.querySelector("header.hero");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const darkSystem = matchMedia("(prefers-color-scheme: dark)");
  if (!hero || calm.matches || navigator.connection?.saveData) return;

  const folder = document.currentScript.src.replace(/[^/]*$/, "");
  const W = 2022, H = 778, TAU = Math.PI * 2;
  const root = document.documentElement;
  const random = (low, high) => low + Math.random() * (high - low);
  const clamp = value => Math.max(0, Math.min(1, value));
  const isNight = () => root.dataset.theme ? root.dataset.theme === "dark" : darkSystem.matches;

  const vertex = `
    attribute vec2 corner; uniform vec4 view; varying vec2 uv;
    void main() {
      uv = (vec2(corner.x, -corner.y) * .5 + .5) * view.xy + view.zw;
      gl_Position = vec4(corner, 0., 1.);
    }`;
  const fragment = `
    precision highp float;
    varying vec2 uv;
    uniform sampler2D day, night, movement, light;
    uniform float time, dark, wind, intro;
    uniform vec2 pointer;
    const vec2 size = vec2(2022., 778.);

    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
    }
    float cloud(vec2 p) { return noise(p) * .55 + noise(p * 2.1 + 7.) * .3 + noise(p * 4.3 + 19.) * .15; }
    vec3 painting(vec2 p) {
      if (dark <= 0.) return texture2D(day, p).rgb;
      if (dark >= 1.) return texture2D(night, p).rgb;
      return mix(texture2D(day, p).rgb, texture2D(night, p).rgb, dark);
    }

    void main() {
      float depth = texture2D(light, uv).g;
      vec2 p = uv + pointer * (depth - .3) / size;
      vec4 moving = texture2D(movement, p), lit = texture2D(light, p);
      depth = lit.g;

      // Pines bob up and down, flowers and treetops lean, and the hair ripples in the wind.
      float place = noise(p * vec2(8., 5.)) * 6.28;
      float beat = sin(time * 1.25 + place) * .6 + sin(time * 2.2 + place * 1.7) * .4;
      vec2 lean = mix(vec2(1., .15), vec2(.35, 1.), smoothstep(.83, .87, p.x) * smoothstep(.62, .56, p.y));
      vec2 push = lean * (beat * (1.8 + wind * 3.2) + wind * 1.5) * moving.r;
      float hair = smoothstep(.022, .008, abs(p.x - .7015)) * smoothstep(.06, .04, abs(p.y - .47));
      push += hair * moving.r * vec2(1.4, 2.6) * (sin(time * 3.4 + p.x * 260.) + wind * 1.4);
      vec2 at = p + push / size;

      // Clouds slide along in two overlapping passes, so they never jump back.
      float a = fract(time * .045), b = fract(a + .5);
      float slide = 26. * moving.g / size.x;
      vec3 color = painting(at + vec2(slide * (a - .5), 0.));
      if (moving.g > .004) color = mix(color, painting(at + vec2(slide * (b - .5), 0.)), abs(2. * a - 1.));

      float bright = dot(color, vec3(.3, .59, .11));
      float land = 1. - lit.b, near = smoothstep(.5, .75, depth);
      vec2 px = p * size;

      // Cloud shadows cross the valley, and light sweeps over the snow.
      float shadow = cloud(p * vec2(6., 5.) + vec2(time * .035, 0.));
      color *= 1. + land * (1. - near) * (shadow - .5) * .42;
      float sweep = p.x - (1.15 - fract(time * .04) * 1.1);
      color += color * land * exp(-sweep * sweep * 160.) * smoothstep(.42, .7, bright) * smoothstep(.40, .34, p.y) * .28;

      // Fresh mist rolls through the valley, behind the hiker and the dark trees.
      float band = smoothstep(.36, .45, p.y) * smoothstep(.68, .52, p.y) * smoothstep(.44, .54, p.x) * smoothstep(.93, .87, p.x);
      float mist = smoothstep(.42, .78, cloud(p * vec2(7., 17.) + vec2(time * .05, sin(time * .07))));
      mist *= band * (1. - near) * smoothstep(.10, .26, bright + dark * .06);
      color = mix(color, mix(vec3(1., .86, .74), vec3(.56, .52, .86), dark), mist * mix(.42, .34, dark));

      // Painted stars twinkle at their own pace.
      float own = noise(px / 95.) * 30.;
      color *= 1. + lit.r * dark * (sin(time * 1.9 + own) * .75 + .15);

      // The sun and moon breathe. The sun also turns slow rays.
      vec2 disc = mix(vec2(1644., 83.), vec2(1654., 87.), dark);
      vec2 away = px - disc;
      float far = length(away), edge = mix(63., 50., dark), open = 1. - near * .8;
      float glow = exp(-max(far - edge, 0.) / mix(110., 62., dark)) * (.13 + .07 * sin(time * .9));
      color += mix(vec3(1., .72, .32), vec3(1., .86, .55), dark) * glow * open * smoothstep(edge - 34., edge + 1., far);
      float angle = atan(away.y, away.x);
      float rays = noise(vec2(angle * 5. + time * .05, 3.)) * noise(vec2(angle * 11. - time * .07, 9.));
      color += vec3(1., .78, .42) * rays * exp(-far / 430.) * smoothstep(edge, edge + 40., far) * (1. - dark) * open * .5;

      // Lights walk up the winding path.
      if (moving.b > .1) {
        float warm = smoothstep(.08, .3, color.r - color.b);
        float pulse = pow(.5 + .5 * sin(moving.b * 26. - time * 2.1), 6.);
        color += vec3(1., .74, .34) * pulse * (warm * mix(.45, .95, dark) + .16 * dark) * (1. - near);
      }

      color = mix(color * color * .7, color, intro);
      gl_FragColor = vec4(color, 1.);
    }`;

  function load(name) {
    if (window.StepSceneData?.[name]) return Promise.resolve(window.StepSceneData[name]);
    return new Promise((done, fail) => {
      const script = document.createElement("script");
      script.src = folder + "step-scene-" + name + ".js";
      script.onload = () => done(window.StepSceneData[name]);
      script.onerror = fail;
      document.head.append(script);
    });
  }
  async function picture(url) {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  }

  const scene = document.createElement("div");
  scene.className = "scene";
  scene.setAttribute("aria-hidden", "true");
  const paint = document.createElement("canvas"), air = document.createElement("canvas");
  scene.append(paint, air);
  const gl = paint.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  const pen = air.getContext("2d");
  if (!gl) return;

  let spots, quality = Math.min(devicePixelRatio || 1, 1.75), frame = 0, last = 0, time = 0, stopped = false, visible = true;
  let dark = isNight() ? 1 : 0, wanted = dark, intro = 0, gustAt = 5, gust = 0, wind = .3, slow = 0, seen = 0;
  const box = { w: 0, h: 0, sx: 1, sy: 1, x: 0, y: 0 };
  const look = { x: 0, y: 0, toX: 0, toY: 0 };
  const ready = {};

  function build(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    return shader;
  }
  function texture(unit, image) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    for (const [name, value] of [["WRAP_S", "CLAMP_TO_EDGE"], ["WRAP_T", "CLAMP_TO_EDGE"], ["MIN_FILTER", "LINEAR"], ["MAG_FILTER", "LINEAR"]]) {
      gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + name], gl[value]);
    }
  }
  async function need(name, unit) {
    ready[name] ||= load(name).then(picture).then(image => texture(unit, image));
    return ready[name];
  }

  // Match the CSS background exactly, whatever crop the current screen width uses.
  let cleared = true; // Resizing a canvas clears it, so it needs one new frame even behind a dialog.
  function measure() {
    const style = getComputedStyle(hero, "::before");
    const [px, py] = style.backgroundPosition.split(",").pop().trim().split(" ").map(value => parseFloat(value) / 100);
    const cover = style.backgroundSize.includes("cover");
    box.w = scene.clientWidth; box.h = scene.clientHeight;
    if (!box.w || !box.h) return;
    box.sx = box.sy = cover ? Math.max(box.w / W, box.h / H) : box.h / H;
    box.x = (box.w - W * box.sx) * px; box.y = (box.h - H * box.sy) * py;
    for (const canvas of [paint, air]) {
      canvas.width = Math.round(box.w * quality);
      canvas.height = Math.round(box.h * quality);
    }
    cleared = true;
    gl.viewport(0, 0, paint.width, paint.height);
    gl.uniform4f(spots.view, box.w / (W * box.sx), box.h / (H * box.sy), -box.x / (W * box.sx), -box.y / (H * box.sy));
  }

  /* ---- things that live in the air ---- */
  // The wind blows left, the way the hair already streams.
  const flock = { x: 1560, y: 112, pace: 17, birds: [[0, 0, 1], [38, -21, .95], [68, -3, .85], [34, 18, .7], [100, -14, .75]].map(([x, y, s]) => ({ x, y, s, beat: random(0, TAU) })) };
  const lights = Array.from({ length: 30 }, () => ({ x: random(800, 1960), y: random(540, 765), r: random(.6, 1.25), a: random(0, TAU), b: random(.25, .7), c: random(0, TAU) }));
  const butterflies = [
    { x: 1040, y: 690, wing: "#FFB74D", tip: "#7A3B12", phase: 0 }, { x: 1530, y: 660, wing: "#F7F0FF", tip: "#5C55A8", phase: 2.4 }, { x: 1770, y: 560, wing: "#FF8E6B", tip: "#5F2130", phase: 4.4 }];
  const blossoms = [[1000, 715], [1290, 670], [1505, 700], [1765, 605], [1890, 600]];
  const petals = [], meteors = [];
  let nextMeteor = 3;

  const lamp = document.createElement("canvas");
  lamp.width = lamp.height = 64;
  const lampPen = lamp.getContext("2d");
  const halo = lampPen.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [stop, color] of [[0, "#FFFBD0"], [.1, "#FFEFA0"], [.28, "#FFD66A66"], [1, "#FFC84000"]]) halo.addColorStop(stop, color);
  lampPen.fillStyle = halo;
  lampPen.fillRect(0, 0, 64, 64);

  function meteor(x = random(1080, 1600), y = random(8, 48)) { meteors.push({ x, y, life: 0, length: random(80, 135) }); }
  function scatter(x, y, count) {
    for (let i = 0; i < count; i++) petals.push({ x: x + random(-24, 24), y: y + random(-12, 12), vx: random(-95, -40), vy: random(-52, -14), turn: random(0, TAU), spin: random(-4, 4), life: 0, last: random(3.2, 5.5), size: random(2.6, 4.4), color: ["#FF8A3C", "#FFA94F", "#FF7350"][i % 3] });
  }

  function drawAir(step) {
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, air.width, air.height);
    pen.setTransform(box.sx * quality, 0, 0, box.sy * quality, box.x * quality, box.y * quality);
    pen.lineCap = pen.lineJoin = "round";

    flock.x -= flock.pace * (1 + wind * .5) * step;
    flock.pace += (17 - flock.pace) * step * .35;
    if (flock.x < 760) { flock.x = 1900; flock.y = random(62, 122); }
    for (const bird of flock.birds) {
      const x = flock.x + bird.x + Math.sin(time * .5 + bird.beat) * 5, y = flock.y + bird.y + Math.sin(time * .8 + bird.beat) * 4;
      const strength = clamp((x - 930) / 90) * clamp((1735 - x) / 50);
      if (!strength) continue;
      // A few wing beats, then a glide.
      const resting = clamp(Math.sin(time * .75 + bird.beat * 2) * 2.4 + .2);
      const tip = -Math.sin(time * 8.5 + bird.beat * 3) * 8 * (1 - resting) - 5 * resting;
      pen.globalAlpha = strength;
      pen.fillStyle = dark > .5 ? "#080F2C" : "#1D3F47";
      pen.save();
      pen.translate(x, y);
      pen.scale(bird.s, bird.s);
      pen.beginPath();
      pen.moveTo(-13, tip); pen.quadraticCurveTo(-7, -3 + tip * .35, 0, 1);
      pen.quadraticCurveTo(7, -3 + tip * .35, 13, tip); pen.quadraticCurveTo(7, 1 + tip * .2, 0, 4.4);
      pen.quadraticCurveTo(-7, 1 + tip * .2, -13, tip);
      pen.fill();
      pen.restore();
    }

    nextMeteor -= step;
    if (nextMeteor < 0) { nextMeteor = random(4.5, 10); if (dark > .9) meteor(); }
    for (const star of meteors) {
      star.life += step / .95;
      const head = star.life * 210, tail = Math.max(0, head - star.length), k = .43;
      const x = star.x - head, y = star.y + head * k;
      const streak = pen.createLinearGradient(x, y, star.x - tail, star.y + tail * k);
      streak.addColorStop(0, "#FFF9DF"); streak.addColorStop(.12, "#FFE9A8CC"); streak.addColorStop(1, "#FFD98000");
      pen.globalAlpha = clamp(star.life * 6) * clamp((1 - star.life) * 2.4) * dark;
      pen.strokeStyle = streak; pen.lineWidth = 2.4;
      pen.beginPath(); pen.moveTo(x, y); pen.lineTo(star.x - tail, star.y + tail * k); pen.stroke();
      pen.drawImage(lamp, x - 11, y - 11, 22, 22);
    }

    // Fireflies at night, sunlit pollen by day.
    pen.globalCompositeOperation = "lighter";
    for (const dot of lights) {
      const x = dot.x + Math.sin(time * dot.b + dot.a) * 46 + Math.sin(time * dot.b * 2.3 + dot.c) * 14 - wind * 10;
      const y = dot.y + Math.cos(time * dot.b * 1.3 + dot.c) * 26;
      const blink = clamp(Math.sin(time * (1 + dot.b) + dot.c * 3) * 1.1 + .35);
      const size = dot.r * (15 + 25 * dark);
      pen.globalAlpha = blink * (.34 + .56 * dark);
      pen.drawImage(lamp, x - size / 2, y - size / 2, size, size);
    }
    pen.globalCompositeOperation = "source-over";

    if (dark < .95) for (const fly of butterflies) {
      const t = time * .42 + fly.phase;
      const x = fly.x + Math.sin(t) * 74 + Math.sin(t * 2.7) * 20, y = fly.y + Math.sin(t * 1.9) * 28 + Math.sin(time * 5 + fly.phase) * 3;
      const open = .25 + .75 * Math.abs(Math.sin(time * 9 + fly.phase));
      pen.globalAlpha = 1 - dark;
      pen.save();
      pen.translate(x, y);
      pen.rotate(Math.cos(t) * .5);
      for (const side of [-1, 1]) {
        pen.save();
        pen.scale(side * open, 1);
        pen.fillStyle = fly.wing; pen.strokeStyle = fly.tip; pen.lineWidth = 1.3;
        pen.beginPath(); pen.moveTo(0, 0); pen.bezierCurveTo(3, -11, 13, -11, 11, -2); pen.bezierCurveTo(11, 1, 5, 1, 0, 0);
        pen.bezierCurveTo(9, 1, 9, 9, 4, 8); pen.bezierCurveTo(1, 7, 0, 3, 0, 0); pen.fill(); pen.stroke();
        pen.restore();
      }
      pen.strokeStyle = fly.tip; pen.lineWidth = 1.7;
      pen.beginPath(); pen.moveTo(0, -3); pen.lineTo(0, 5); pen.stroke();
      pen.restore();
    }

    for (const petal of petals) {
      petal.life += step;
      petal.x += (petal.vx - wind * 60) * step;
      petal.y += (petal.vy + Math.sin(petal.life * 3 + petal.turn) * 26) * step;
      petal.vy += 9 * step;
      pen.globalAlpha = clamp(petal.life * 4) * clamp((petal.last - petal.life) * 1.2);
      pen.fillStyle = petal.color;
      pen.save();
      pen.translate(petal.x, petal.y);
      pen.rotate(petal.turn + petal.life * petal.spin);
      pen.scale(1, .35 + .65 * Math.abs(Math.sin(petal.life * 3.1 + petal.turn)));
      pen.beginPath(); pen.ellipse(0, 0, petal.size * 1.5, petal.size, 0, 0, TAU); pen.fill();
      pen.restore();
    }
    for (const [list, over] of [[petals, item => item.life > item.last], [meteors, item => item.life > 1]]) {
      for (let i = list.length; i--;) if (over(list[i])) list.splice(i, 1);
    }
    pen.globalAlpha = 1;
  }

  function blow(strength = 1) { gust = Math.max(gust, strength); }

  function draw(now) {
    frame = 0;
    if (stopped || !visible || document.hidden) return;
    frame = requestAnimationFrame(draw);
    if (!cleared && document.querySelector("dialog[open]")) { last = now; return; }
    const gap = (now - last) / 1000, step = Math.min(gap, .05);
    last = now;
    time += step;

    // Lower the resolution on a slow device, then fall back to the still painting.
    if (++seen > 20 && gap < .5) slow = slow * .95 + gap * .05;
    if (slow > .045) {
      slow = 0; seen = 0;
      if (quality <= .6) return stop();
      quality = Math.max(.6, quality * .7);
      measure();
    }

    gustAt -= step;
    if (gustAt < 0) { gustAt = random(9, 16); blow(random(.55, 1)); const [x, y] = blossoms[Math.floor(random(0, blossoms.length))]; scatter(x, y, 4); }
    gust *= Math.exp(-step * .75);
    wind += (.3 + .16 * Math.sin(time * .37) + gust - wind) * Math.min(1, step * 2.4);
    intro += (1 - intro) * Math.min(1, step * 1.5);
    dark = wanted > dark ? Math.min(wanted, dark + step / 1.5) : Math.max(wanted, dark - step / 1.5);
    look.x += (look.toX - look.x) * Math.min(1, step * 3.5);
    look.y += (look.toY - look.y) * Math.min(1, step * 3.5);

    gl.uniform1f(spots.time, time);
    gl.uniform1f(spots.dark, dark);
    gl.uniform1f(spots.wind, wind);
    gl.uniform1f(spots.intro, intro);
    gl.uniform2f(spots.pointer, look.x * 15 + Math.sin(time * .22) * 3, look.y * 7);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    drawAir(step);
    cleared = false;
    scene.classList.add("is-live");
  }
  function wake() { if (!frame && !stopped) { last = performance.now(); frame = requestAnimationFrame(draw); } }
  function stop() { stopped = true; cancelAnimationFrame(frame); scene.remove(); hero.classList.remove("has-scene"); }

  async function followTheme() {
    const next = isNight();
    try { await need(next ? "night" : "day", next ? 1 : 0); } catch { return stop(); }
    if (next === isNight()) { wanted = next ? 1 : 0; wake(); }
  }

  async function start() {
    const program = gl.createProgram();
    gl.attachShader(program, build(gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, build(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(gl.getAttribLocation(program, "corner"), 2, gl.FLOAT, false, 0, 0);
    spots = Object.fromEntries(["view", "time", "dark", "wind", "intro", "pointer"].map(name => [name, gl.getUniformLocation(program, name)]));
    ["day", "night", "movement", "light"].forEach((name, unit) => gl.uniform1i(gl.getUniformLocation(program, name), unit));

    const maps = await load("maps").then(urls => Promise.all(urls.map(picture)));
    maps.forEach((image, i) => texture(2 + i, image));
    await need(dark ? "night" : "day", dark);
    if (calm.matches) return;
    hero.prepend(scene);
    hero.classList.add("has-scene");
    measure();
    new ResizeObserver(() => { measure(); wake(); }).observe(scene);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) wake(); }).observe(hero);
    new MutationObserver(followTheme).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    darkSystem.addEventListener("change", followTheme);
    document.addEventListener("visibilitychange", wake);
    calm.addEventListener("change", () => { if (calm.matches) stop(); });
    paint.addEventListener("webglcontextlost", stop);

    hero.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse") return;
      const area = hero.getBoundingClientRect();
      look.toX = (event.clientX - area.left) / area.width * 2 - 1;
      look.toY = (event.clientY - area.top) / area.height * 2 - 1;
    });
    hero.addEventListener("pointerleave", () => { look.toX = look.toY = 0; });
    // Tap the landscape: a gust, with shooting stars at night or petals and startled birds by day.
    hero.addEventListener("click", event => {
      if (stopped || event.target.closest("a, button, .plane")) return;
      const area = scene.getBoundingClientRect();
      const x = (event.clientX - area.left - box.x) / box.sx, y = (event.clientY - area.top - box.y) / box.sy;
      blow(1.3);
      flock.pace = 95;
      scatter(x, y, 12);
      if (dark > .5) for (let i = 0; i < 3; i++) setTimeout(meteor, i * 260);
    });
    wake();
    // Fetch the other half of the day while idle, so the theme button can cross-fade at once.
    setTimeout(() => need(dark ? "day" : "night", dark ? 0 : 1).catch(() => {}), 3500);
  }
  start().catch(stop);
})();
