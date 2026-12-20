"use strict";
// Interactive FoveaQ figures, built from the layered SVG artwork of the animated Figures 2 and 3.
// Coordinates refer to the original artwork. Each revealed region stays visible.
(function () {
  const A = "./static/figures/";

  // Figure 2 plays candidates one at a time (a1 blue, a2 pink, a3 green) in Project and Foveation.
  const LEAD = 0.46;
  const P_STEP = 0.32, P_CAND = 6 * P_STEP + 0.6;          // per-timestep and per-candidate durations
  const F_STEP = 0.36, F_CAND = 6 * F_STEP + 0.45;
  const P_AT = 1.7, P_LEN = LEAD + 3 * P_CAND + 1.2;
  const F_AT = P_AT + P_LEN, F_LEN = LEAD + 3 * F_CAND + 0.9;

  function projectOverlays() {
    const out = [];
    for (let c = 1; c <= 3; c++) {
      const base = LEAD + (c - 1) * P_CAND;
      for (let k = 1; k <= 6; k++) {
        const at = base + (k - 1) * P_STEP;
        // Each candidate's path grows point by point and then stays.
        // Show one candidate at a time; its full path stays until the next candidate starts.
        const until = k < 6 ? at + P_STEP : base + P_CAND;
        out.push([A + "figure-2-camera-paths-c" + c + "-" + k + ".svg", at, 0, until]);
      }
    }
    // Finally show all three paths together.
    out.push([A + "figure-2-camera-paths-6.svg", LEAD + 3 * P_CAND, .3]);
    return out;
  }

  function foveationOverlays() {
    const out = [[A + "figure-2-rectification-lines.svg"], [A + "figure-2-crop-gridlines.svg"]];
    for (let c = 1; c <= 3; c++) {
      const base = LEAD + (c - 1) * F_CAND, blockEnd = base + F_CAND;
      for (let k = 1; k <= 6; k++) {
        const at = base + (k - 1) * F_STEP;
        const until = k < 6 ? at + F_STEP : blockEnd;
        out.push([A + "figure-2-crop-grid-c" + c + "-" + k + ".svg", at + 0.08, .07, until]);
        out.push([A + "figure-2-crop-paths-c" + c + "-" + k + ".svg", at, 0, until]);
      }
    }
    // Finally show all three paths together.
    out.push([A + "figure-2-crop-paths-6.svg", LEAD + 3 * F_CAND, .3]);
    return out;
  }

  const FIG2 = {
    id: 2, asset: A + "figure-2.svg?v=3", w: 718, h: 800,
    stages: [
      { at: 0, label: "Candidates", copy: "The base policy proposes N candidate action chunks for the same observation (here N = 3). Which one will succeed?",
        boxes: [[0,0,718,122]],
        trace: { asset: A + "figure-2-action-chunk.svg", x: 394, width: 107 } },
      { at: P_AT, label: "Project", copy: "Forward kinematics and camera calibration project each candidate's gripper path into the top and wrist views, one candidate at a time (a<sub>1</sub>, a<sub>2</sub>, a<sub>3</sub>). In the top view the paths nearly overlap.",
        boxes: [[0,122,718,202]],
        overlays: projectOverlays() },
      { at: F_AT, label: "Foveation", copy: "Zooming into the wrist views, FoveaQ foveates along one candidate at a time: at each projected point it gathers features from the surrounding grid cells. Because the paths relate differently to the object, each candidate gathers different evidence.",
        boxes: [[0,324,718,172]],
        overlays: foveationOverlays() },
      { at: F_AT + F_LEN, label: "Fuse", copy: "Features from all views, timesteps, and points are aggregated into projection features p<sub>i</sub>, one candidate-specific representation per action chunk.",
        boxes: [[0,496,718,141]] },
      { at: F_AT + F_LEN + 1.75, label: "Score", copy: "The critic scores each candidate from its projection features p<sub>i</sub> together with the images, robot state, and action.",
        boxes: [[0,637,718,64],[0,701,524,99,.55]],
        overlays: [[A + "figure-2-critic-output-arrows.svg", .55]] },
      { at: F_AT + F_LEN + 3.5, label: "Select", copy: "The robot executes the first few actions of a<sub>3</sub>, the highest-scoring candidate. Q values are illustrative.",
        boxes: [[524,701,194,99]] }
    ],
    end: F_AT + F_LEN + 5.65,
    // While one candidate is being projected or foveated, blur and fade the other candidates' rows.
    rows: [[345,49,170,22],[345,71,170,24],[345,95,170,24]],
    rowFocus: [1, 2, 3].flatMap((c) => [
      [c, P_AT + LEAD + (c - 1) * P_CAND, P_AT + LEAD + c * P_CAND],
      [c, F_AT + LEAD + (c - 1) * F_CAND, F_AT + LEAD + c * F_CAND]
    ])
  };

  const FIG3 = {
    id: 3, asset: A + "figure-3.svg?v=3", w: 585, h: 800, speed: .85,
    stages: [
      { at: 0, label: "Inputs", copy: "The critic receives the robot state s<sub>t</sub>, one candidate action chunk a<sub>t:t+H</sub>, and the multi-view camera images.",
        boxes: [[0,0,338,83],[0,83,541,156]],
        trace: { asset: A + "figure-3-action-chunk.svg", x: 176, width: 31 } },
      { at: 1.65, label: "Encode", copy: "A CNN encoder, trained from scratch, maps each camera image to a spatial feature grid. Each image is encoded once and shared by all candidates.",
        boxes: [[0,239,541,50]], context: [[0,83,541,156]], overlays: [[A + "figure-3-camera-encoder-arrows.svg"]] },
      { at: 3.25, label: "Project", copy: "Forward kinematics and camera calibration map the candidate's gripper path, at six timesteps, onto each view's feature grid.",
        boxes: [[338,0,247,83],[541,83,44,206],[0,289,585,157,.78]], context: [[0,0,338,83]],
        overlays: [
          [A + "figure-3-encoder-arrows.svg", .55],
          [A + "figure-3-projected-gridlines.svg", .78],
          [A + "figure-3-projected-step-1.svg", 1.14, .11],
          [A + "figure-3-projected-step-2.svg", 1.28, .11],
          [A + "figure-3-projected-step-3.svg", 1.42, .11],
          [A + "figure-3-projected-step-4.svg", 1.56, .11],
          [A + "figure-3-projected-step-5.svg", 1.70, .11],
          [A + "figure-3-projected-step-6.svg", 1.84, .11]
        ],
        draws: [[A + "figure-3-projection-arrow.svg", .03, .74,
          [[[336.5,44.04],[558.3,44.04],[558.3,374.63],[542.5,374.63]]]]] },
      { at: 5.4, label: "Sample", copy: "Each projected point bilinearly interpolates its four neighboring grid cells (stronger shading = larger weight) to produce one local feature.",
        boxes: [[0,446,585,59]], context: [[0,289,585,157]],
        overlays: [
          [A + "figure-3-sampling-grid-1.svg", 0.30, .07, 0.57],
          [A + "figure-3-sampling-dot-1.svg", 0.20, .06, 0.57],
          [A + "figure-3-sampling-step-1.svg", 0.42, .13],
          [A + "figure-3-sampling-grid-2.svg", 0.67, .07, 0.94],
          [A + "figure-3-sampling-dot-2.svg", 0.57, .06, 0.94],
          [A + "figure-3-sampling-step-2.svg", 0.79, .13],
          [A + "figure-3-sampling-grid-3.svg", 1.04, .07, 1.31],
          [A + "figure-3-sampling-dot-3.svg", 0.94, .06, 1.31],
          [A + "figure-3-sampling-step-3.svg", 1.16, .13],
          [A + "figure-3-sampling-grid-4.svg", 1.41, .07, 1.68],
          [A + "figure-3-sampling-dot-4.svg", 1.31, .06, 1.68],
          [A + "figure-3-sampling-step-4.svg", 1.53, .13],
          [A + "figure-3-sampling-grid-5.svg", 1.78, .07, 2.05],
          [A + "figure-3-sampling-dot-5.svg", 1.68, .06, 2.05],
          [A + "figure-3-sampling-step-5.svg", 1.90, .13],
          [A + "figure-3-sampling-grid-6.svg", 2.15, .07, 2.63],
          [A + "figure-3-sampling-dot-6.svg", 2.05, .06, 2.63],
          [A + "figure-3-sampling-step-6.svg", 2.27, .13]
        ] },
      { at: 8.05, label: "Aggregate", copy: "The sampled features and their geometric descriptors (image coordinates, depth, validity) are aggregated into projection features p<sub>i</sub>.",
        boxes: [[0,505,585,60],[206,565,166,35],[206,600,133,24]], context: [[0,446,585,59]] },
      { at: 9.75, label: "Fuse", copy: "The projection features are added to the action embedding and concatenated with the image\u2013state embedding.",
        boxes: [[0,565,206,59],[372,565,213,59],[339,600,33,24],[0,624,585,64,1]], context: [[206,572,166,28],[206,600,133,24]],
        draws: [[A + "figure-3-concatenation-input-arrows.svg", .43, .46,
          [[[101.25,618.4],[101.25,670.21],[224,670.21]], [[387.48,621],[387.48,670.21],[368.5,670.21]]]]] },
      { at: 11.55, label: "Predict", copy: "An MLP head predicts Q(s<sub>t</sub>, a<sub>t:t+H</sub>), the value of this action chunk.",
        boxes: [[0,688,585,60],[0,748,585,52,.55]], context: [[226,632,141,50]],
        overlays: [[A + "figure-3-concatenation-bracket.svg"]],
        draws: [
          [A + "figure-3-concatenation-arrow.svg", 0, .4, [[[292.5,688],[292.5,704]]]],
          [A + "figure-3-mlp-output-arrow.svg", .55, .4, [[[292.5,744.5],[292.5,760]]]]
        ] }
    ],
    end: 13.7
  };

  const NS = "http://www.w3.org/2000/svg";
  const svgIcon = (d) => '<svg class="fq-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="' + d + '"/></svg>';
  const ICON = {
    play: svgIcon("M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"),
    pause: svgIcon("M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"),
    replay: svgIcon("M12 5V2L7.5 6.5 12 11V8a5 5 0 1 1-5 5H5a7 7 0 1 0 7-8z"),
    pointer: svgIcon("M5 3l14 7.5-6 1.6 3.6 6.4-2.6 1.5-3.6-6.4L6 18z")
  };
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  let uid = 0;

  function node(tag, attrs = {}) {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    return n;
  }

  // Build the layered artwork inside `parent` (a <g>), with clip/mask definitions in `defs`.
  // Returns render(t), which draws the figure as it looks at animation time t.
  function buildArt(defs, parent, data) {
    const p = "fq" + (uid++) + "-";
    const source = p + "src";
    defs.append(node("image", { id: source, href: data.asset, width: data.w, height: data.h, preserveAspectRatio: "none" }));
    const layers = data.stages.map((stage, index) => {
      const regions = new Map();
      for (const [x, y, width, height, delay = 0] of stage.boxes) {
        if (!regions.has(delay)) regions.set(delay, []);
        regions.get(delay).push({ x, y, width, height });
      }
      const out = [...regions].map(([delay, rects], r) => {
        const id = p + "clip-" + index + "-" + r;
        const clip = node("clipPath", { id });
        clip.append(...rects.map((rect) => node("rect", rect)));
        defs.append(clip);
        const layer = node("use", { href: "#" + source, "clip-path": "url(#" + id + ")", opacity: 0 });
        parent.append(layer);
        return { delay, layer };
      });
      for (const [href, delay = 0, duration = .4, until = Infinity] of stage.overlays || []) {
        const layer = node("image", { href, width: data.w, height: data.h, preserveAspectRatio: "none", opacity: 0 });
        parent.append(layer);
        out.push({ delay, duration, until, layer });
      }
      for (const [href, delay, duration, routes] of stage.draws || []) {
        const id = p + "mask-" + index + "-" + out.length;
        const mask = node("mask", { id, maskUnits: "userSpaceOnUse", x: 0, y: 0, width: data.w, height: data.h });
        const strokes = routes.map((route) => node("polyline", {
          points: route.map(([x, y]) => x + "," + y).join(" "), fill: "none", stroke: "white",
          "stroke-width": 6, "stroke-linejoin": "round", pathLength: 1, "stroke-dasharray": "1 1", "stroke-dashoffset": 1
        }));
        mask.append(...strokes);
        defs.append(mask);
        const layer = node("image", { href, width: data.w, height: data.h, preserveAspectRatio: "none", mask: "url(#" + id + ")", opacity: 0 });
        parent.append(layer);
        out.push({ delay, duration, strokes, layer });
      }
      if (stage.trace) {
        const { asset, x, width } = stage.trace;
        const id = p + "trace";
        const clip = node("clipPath", { id });
        const reveal = node("rect", { x, y: 0, width: 0, height: data.h });
        clip.append(reveal);
        defs.append(clip);
        parent.append(node("image", { href: asset, width: data.w, height: data.h, preserveAspectRatio: "none", "clip-path": "url(#" + id + ")" }));
        out.push({ reveal, width });
      }
      return out;
    });

    // Row focus: one dimming group per candidate that blurs and fades the other rows.
    const rowDims = [];
    if (data.rows) {
      const blurId = p + "rowblur";
      const f = node("filter", { id: blurId, x: "-5%", y: "-20%", width: "110%", height: "140%" });
      f.append(node("feGaussianBlur", { stdDeviation: 1.6 }));
      defs.append(f);
      const trace = data.stages[0].trace;
      data.rows.forEach((_, c) => {
        const others = data.rows.filter((_, r) => r !== c);
        const id = p + "rowclip-" + c;
        const clip = node("clipPath", { id });
        clip.append(...others.map(([x, y, w, h]) => node("rect", { x, y, width: w, height: h })));
        defs.append(clip);
        const g = node("g", { "clip-path": "url(#" + id + ")", opacity: 0 });
        g.append(node("rect", { x: 0, y: 0, width: data.w, height: data.h, fill: "#fff" }));
        const blurred = node("g", { filter: "url(#" + blurId + ")", opacity: 0.45 });
        blurred.append(node("use", { href: "#" + source }));
        if (trace) blurred.append(node("image", { href: trace.asset, width: data.w, height: data.h, preserveAspectRatio: "none" }));
        g.append(blurred);
        parent.append(g);
        rowDims.push(g);
      });
    }

    return function render(t) {
      const time = clamp(t, 0, data.end);
      if (rowDims.length) {
        let level = [0, 0, 0];
        for (const [c, a, b] of data.rowFocus) {
          // fade in over 0.25 s, out over 0.25 s
          const v = clamp(Math.min((time - a) / 0.25, (b - time) / 0.25), 0, 1);
          level[c - 1] = Math.max(level[c - 1], v);
        }
        rowDims.forEach((g, i) => g.setAttribute("opacity", level[i]));
      }
      let active = 0;
      data.stages.forEach((stage, index) => {
        const age = time - stage.at;
        if (age >= 0) active = index;
        for (const { delay, duration, until = Infinity, strokes, layer, reveal, width } of layers[index]) {
          if (strokes) {
            const pr = clamp((age - delay) / duration, 0, 1);
            layer.setAttribute("opacity", Number(pr > 0));
            strokes.forEach((s) => s.setAttribute("stroke-dashoffset", 1 - pr));
            continue;
          }
          if (reveal) {
            reveal.setAttribute("width", width * clamp((age - .16) / .8, 0, 1));
            continue;
          }
          const pr = duration === 0 ? Number(age >= delay) : clamp((age - delay) / (duration ?? .4), 0, 1);
          const op = age >= until ? 0 : index === 0 ? Number(age >= delay) : pr * pr * (3 - 2 * pr);
          layer.setAttribute("opacity", op);
        }
      });
      return active;
    };
  }

  function makeSvg(data, cls) {
    const svg = node("svg", { viewBox: "0 0 " + data.w + " " + data.h, class: cls, "aria-hidden": "true" });
    const defs = node("defs");
    svg.append(defs);
    return { svg, defs };
  }

  function stageEnd(data, i) {
    return i + 1 < data.stages.length ? data.stages[i + 1].at : data.end;
  }

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function stageList(data, onPick) {
    const ol = el("ol", "fq-steps");
    const items = data.stages.map((stage, i) => {
      const li = el("li", "fq-step");
      const btn = el("button", "fq-step-btn");
      btn.type = "button";
      btn.append(el("span", "fq-step-num", String(i + 1)), el("span", "fq-step-label", stage.label));
      const copy = el("p", "fq-step-copy");
      // Step copy is authored in this file; only the method name is marked up.
      copy.innerHTML = stage.copy.replace(/FoveaQ/g, '<span class="method-name">FoveaQ</span>');
      const bar = el("span", "fq-step-bar");
      bar.append(el("span", "fq-step-fill"));
      btn.addEventListener("click", () => onPick(i));
      li.append(btn, bar, copy);
      ol.append(li);
      return li;
    });
    return { ol, items };
  }

  function whenVisible(target, onShow, onHide) {
    if (!("IntersectionObserver" in window)) { onShow(); return; }
    new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? onShow() : onHide()));
    }, { threshold: 0.3 }).observe(target);
  }

  // ---------- Figure 2: full-width narrated player ----------
  function mountStory(root, data) {
    root.classList.add("fq-story");
    const stageBox = el("div", "fq-story-art");
    const { svg, defs } = makeSvg(data, "fq-art");
    svg.setAttribute("role", "img");
    svg.removeAttribute("aria-hidden");
    svg.setAttribute("aria-label", "Animated overview: three candidate action chunks are projected into three camera views, local features are gathered and fused, and the critic selects the highest-scoring candidate.");
    const g = node("g");
    svg.append(g);
    const render = buildArt(defs, g, data);
    stageBox.append(svg);

    const side = el("div", "fq-story-side");
    side.append(el("p", "fq-kicker", "How FoveaQ picks an action"));
    const { ol, items } = stageList(data, (i) => { seekTo(plan[i].w0 + 0.001); play(); });
    side.append(ol);

    const controls = el("div", "fq-controls");
    const toggle = el("button", "fq-btn fq-toggle");
    toggle.type = "button";
    const seek = el("input", "fq-seek");
    seek.type = "range"; seek.min = 0; seek.max = data.end; seek.step = 0.01; seek.value = 0;
    seek.setAttribute("aria-label", "Animation position");
    const replay = el("button", "fq-btn fq-replay");
    replay.type = "button";
    replay.innerHTML = ICON.replay + '<span class="sr-only">Replay</span>';
    controls.append(toggle, seek, replay);
    side.append(controls);

    root.append(stageBox, side);

    // Reading-paced timeline: each step stays on screen until its text can be read.
    // `w` is wall-clock playback time; each step's drawing plays at ANIM_SPEED, then holds.
    const ANIM_SPEED = 0.75, WPS = 3.3, BASE_READ = 1.8, END_HOLD = 3.0;
    const plan = data.stages.map((s, i) => {
      const animLen = stageEnd(data, i) - s.at;
      const words = s.copy.split(/\s+/).length;
      const dwell = Math.max(animLen / ANIM_SPEED + 1.0, BASE_READ + words / WPS);
      return { at: s.at, animLen, dwell };
    });
    let acc = 0;
    plan.forEach((p) => { p.w0 = acc; acc += p.dwell; });
    const TOTAL = acc + END_HOLD;
    seek.max = TOTAL;
    seek.step = 0.02;

    function animTime(w) {
      for (let i = plan.length - 1; i >= 0; i--) {
        const p = plan[i];
        // Stop just short of the next step so its drawing does not start early.
        const cap = i < plan.length - 1 ? p.animLen - 1e-3 : p.animLen;
        if (w >= p.w0) return p.at + Math.min(cap, (w - p.w0) * ANIM_SPEED);
      }
      return 0;
    }

    let w = 0, playing = false, raf = null, last = 0, visible = false, userPaused = false, prev = -1;

    function draw() {
      render(animTime(Math.min(w, acc)));
      let active = 0;
      plan.forEach((p, i) => { if (w >= p.w0) active = i; });
      seek.value = w;
      items.forEach((li, i) => {
        const p = plan[i];
        const pr = clamp((w - p.w0) / p.dwell, 0, 1);
        li.querySelector(".fq-step-fill").style.transform = "scaleX(" + pr + ")";
        li.classList.toggle("is-done", w >= p.w0 + p.dwell);
      });
      if (active !== prev) {
        prev = active;
        items.forEach((li, i) => li.classList.toggle("is-active", i === active));
      }
    }
    function setToggle() {
      toggle.innerHTML = (playing ? ICON.pause : ICON.play) + '<span class="sr-only">' + (playing ? "Pause" : "Play") + "</span>";
    }
    function seekTo(t) { w = clamp(t, 0, TOTAL); draw(); }
    function tick(now) {
      if (!playing) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      w += dt;
      if (w >= TOTAL) w = 0;
      draw();
      raf = requestAnimationFrame(tick);
    }
    function play() {
      if (playing) return;
      playing = true; userPaused = false; last = performance.now();
      setToggle();
      raf = requestAnimationFrame(tick);
    }
    function pause(byUser) {
      playing = false;
      if (byUser) userPaused = true;
      if (raf) cancelAnimationFrame(raf);
      raf = null;
      setToggle();
    }
    toggle.addEventListener("click", () => (playing ? pause(true) : play()));
    replay.addEventListener("click", () => { seekTo(0); play(); });
    seek.addEventListener("input", () => { pause(true); seekTo(Number(seek.value)); });

    setToggle();
    if (reduceMotion) { seekTo(acc); return; }
    // ?t=S opens the overview paused at S seconds (useful for sharing a specific step).
    const startAt = Number(new URLSearchParams(location.search).get("t"));
    if (startAt > 0) { seekTo(startAt); userPaused = true; return; }
    seekTo(0);
    whenVisible(root, () => { visible = true; if (!userPaused) play(); }, () => { visible = false; pause(false); });
  }

  // ---------- Figure 3: hover-to-focus explorer ----------
  function mountExplorer(root, data) {
    root.classList.add("fq-explorer");
    const speed = data.speed || 1;
    const stageBox = el("div", "fq-explorer-art");

    // Base: the complete figure, blurred and dimmed while a part is in focus.
    const base = makeSvg(data, "fq-art fq-base");
    base.svg.setAttribute("role", "img");
    base.svg.removeAttribute("aria-hidden");
    base.svg.setAttribute("aria-label", "FoveaQ architecture: inputs, image encoders, projection of the gripper path, bilinear sampling, aggregation, fusion, and the MLP head that predicts Q.");
    const bg = node("g");
    base.svg.append(bg);
    buildArt(base.defs, bg, data)(data.end);

    // Focus: a sharp copy clipped to the active part, replaying that step on a loop.
    const focus = makeSvg(data, "fq-art fq-focus");
    const clipId = "fq-focus-clip-" + (uid++);
    const clip = node("clipPath", { id: clipId });
    focus.defs.append(clip);
    const fg = node("g", { "clip-path": "url(#" + clipId + ")" });
    fg.append(node("rect", { x: 0, y: 0, width: data.w, height: data.h, fill: "#fff" }));
    focus.svg.append(fg);
    const renderFocus = buildArt(focus.defs, fg, data);

    // Hotspots: invisible regions that pick a part on hover, focus, or tap.
    const hot = makeSvg(data, "fq-art fq-hot");
    hot.svg.removeAttribute("aria-hidden");
    data.stages.forEach((stage, i) => {
      const grp = node("g", { class: "fq-hot-group", tabindex: "0", role: "button", "aria-label": "Focus step " + (i + 1) + ": " + stage.label });
      stage.boxes.forEach(([x, y, w, h]) => grp.append(node("rect", { x, y, width: w, height: h })));
      grp.addEventListener("mouseenter", () => activate(i));
      grp.addEventListener("focus", () => activate(i));
      grp.addEventListener("click", () => activate(i));
      grp.addEventListener("keydown", (e) => { if (e.key === "Escape") deactivate(); });
      hot.svg.append(grp);
    });
    stageBox.append(base.svg, focus.svg, hot.svg);
    stageBox.addEventListener("mouseleave", () => { if (!pinned) deactivate(); });

    const side = el("div", "fq-explorer-side");
    const hint = el("p", "fq-hint");
    hint.innerHTML = ICON.pointer + ' Hover over (or tap) any part of the diagram, or pick a step, to isolate it and replay how it works.';
    side.append(hint);
    let pinned = false;
    const { ol, items } = stageList(data, (i) => {
      if (pinned && active === i) { pinned = false; deactivate(); return; }
      pinned = true; activate(i);
    });
    side.append(ol);
    root.append(stageBox, side);

    let active = -1, raf = null, t0 = 0;
    const HOLD = 1.0;

    function activate(i) {
      if (active === i) return;
      active = i;
      const s = data.stages[i];
      clip.replaceChildren(...s.boxes.concat(s.context || []).map(([x, y, w, h]) => node("rect", { x, y, width: w, height: h })));
      root.classList.add("is-focused");
      items.forEach((li, k) => li.classList.toggle("is-active", k === i));
      resetFills();
      t0 = performance.now();
      if (raf) cancelAnimationFrame(raf);
      if (reduceMotion) { renderFocus(data.end); return; }
      raf = requestAnimationFrame(loop);
    }
    function deactivate() {
      active = -1;
      root.classList.remove("is-focused");
      items.forEach((li) => li.classList.remove("is-active"));
      resetFills();
      if (raf) cancelAnimationFrame(raf);
      raf = null;
    }
    function resetFills() {
      items.forEach((li) => { li.querySelector(".fq-step-fill").style.transform = "scaleX(0)"; });
    }
    function loop(now) {
      if (active < 0) return;
      const s = data.stages[active], e = stageEnd(data, active);
      const span = (e - s.at) / speed + HOLD;
      const local = ((now - t0) / 1000) % span;
      const frozen = Number(new URLSearchParams(location.search).get("ft"));
      const t = frozen ? Math.min(e, s.at + frozen) : Math.min(e, s.at + local * speed);
      renderFocus(t);
      const fill = items[active].querySelector(".fq-step-fill");
      fill.style.transform = "scaleX(" + clamp((t - s.at) / (e - s.at), 0, 1) + ")";
      raf = requestAnimationFrame(loop);
    }
    // ?focus=N opens with step N in focus (handy for linking to a specific step).
    const f = Number(new URLSearchParams(location.search).get("focus"));
    if (f >= 1 && f <= data.stages.length) { pinned = true; activate(f - 1); }
    document.addEventListener("click", (e) => {
      if (pinned && !root.contains(e.target)) { pinned = false; deactivate(); }
    });
  }

  // ---------- Batch-online plot: hover a subplot to play that task's FoveaQ rollout ----------
  function mountRolloutHover(root) {
    const pop = root.querySelector(".ms-pop");
    const video = pop.querySelector("video");
    const cap = pop.querySelector(".ms-pop-cap");
    const hots = Array.from(root.querySelectorAll(".ms-hot"));
    let current = null, pinned = false;

    function show(hot) {
      if (current === hot) return;
      current = hot;
      hots.forEach((h) => h.classList.toggle("is-active", h === hot));
      const t = hot.dataset.task;
      video.poster = hot.dataset.poster || "./static/videos/maniskill/" + t + ".jpg";
      video.src = hot.dataset.src || "./static/videos/maniskill/" + t + ".mp4";
      // Captions are authored in index.html.
      cap.innerHTML = hot.dataset.caption || "<strong>" + t + "</strong> &middot; FoveaQ, batch-online iteration " + hot.dataset.round;
      // Center the popup over the subplot, kept inside the figure.
      const r = root.getBoundingClientRect(), h = hot.getBoundingClientRect();
      const w = pop.offsetWidth || 320;
      const center = h.left - r.left + h.width / 2;
      pop.style.left = clamp(center - w / 2, 0, r.width - w) + "px";
      root.classList.add("is-showing");
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
    }
    function hide() {
      current = null; pinned = false;
      hots.forEach((h) => h.classList.remove("is-active"));
      root.classList.remove("is-showing");
      video.pause();
    }
    hots.forEach((hot) => {
      hot.addEventListener("mouseenter", () => { if (!pinned) show(hot); });
      hot.addEventListener("focus", () => show(hot));
      hot.addEventListener("click", () => {
        if (pinned && current === hot) { hide(); return; }
        pinned = true; current = null; show(hot);
      });
    });
    root.addEventListener("mouseleave", () => { if (!pinned) hide(); });
    document.addEventListener("click", (e) => { if (pinned && !root.contains(e.target)) hide(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".ms-plot").forEach(mountRolloutHover);
    const story = document.getElementById("fq-story");
    const explorer = document.getElementById("fq-explorer");
    if (story) mountStory(story, FIG2);
    if (explorer) mountExplorer(explorer, FIG3);
  });
})();
