// Orthographic ASCII renderer. Each character is a depth-tested sample.
const tau = Math.PI * 2;
function geometry(type) {
  const mesh = [];
  function quad(a, b, c, d, ink) {
    mesh.push([a, b, c, ink], [a, c, d, ink]);
  }
  function box(x, y, z, w, h, d, ink = 1) {
    const corners = Array.from({ length: 8 }, (_, i) => [
      x + (i & 1 ? w : -w) / 2,
      y + (i & 2 ? h : -h) / 2,
      z + (i & 4 ? d : -d) / 2,
    ]);
    for (const [a, b, c, e] of [
      [4, 5, 7, 6],
      [1, 0, 2, 3],
      [0, 4, 6, 2],
      [5, 1, 3, 7],
      [0, 1, 5, 4],
      [6, 7, 3, 2],
    ])
      quad(corners[a], corners[b], corners[c], corners[e], ink);
  }
  function surface(point, ink = 1, steps = 48, rings = 20) {
    const grid = Array.from({ length: steps + 1 }, (_, i) =>
      Array.from({ length: rings + 1 }, (_, j) => point(i / steps, j / rings)),
    );
    for (let i = 0; i < steps; i++)
      for (let j = 0; j < rings; j++)
        quad(
          grid[i][j],
          grid[i + 1][j],
          grid[i + 1][j + 1],
          grid[i][j + 1],
          ink,
        );
  }
  function ball(x, y, z, w, h, d, ink) {
    surface(
      (u, v) => [
        x + w * Math.sin(v * Math.PI) * Math.cos(u * tau),
        y + h * Math.cos(v * Math.PI),
        z + d * Math.sin(v * Math.PI) * Math.sin(u * tau),
      ],
      ink,
    );
  }
  // Closed outline -> smooth extruded solid (ear clipping)
  function extrude(outline, z0, z1, ink, smooth = 0) {
    let p = outline;
    if (smooth) {
      p = outline.flatMap((b, i) => {
        const n = outline.length,
          a = outline[(i + n - 1) % n],
          c = outline[(i + 1) % n],
          d = outline[(i + 2) % n];
        return Array.from({ length: smooth }, (_, k) => {
          const t = k / smooth;
          return [0, 1].map(
            (q) =>
              0.5 *
              (2 * b[q] +
                (c[q] - a[q]) * t +
                (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t +
                (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t),
          );
        });
      });
    }
    const cross = (a, b, c) =>
      (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length];
      quad([...a, z0], [...b, z0], [...b, z1], [...a, z1], ink);
    });
    const rest = [...p];
    const area = p.reduce((sum, a, i) => {
      const b = p[(i + 1) % p.length];
      return sum + a[0] * b[1] - b[0] * a[1];
    }, 0);
    if (area < 0) rest.reverse();
    while (rest.length > 2) {
      let ear = rest.findIndex((b, i) => {
        const a = rest[(i + rest.length - 1) % rest.length],
          c = rest[(i + 1) % rest.length];
        return (
          cross(a, b, c) > 0 &&
          !rest.some(
            (q) =>
              q !== a &&
              q !== b &&
              q !== c &&
              cross(a, b, q) >= 0 &&
              cross(b, c, q) >= 0 &&
              cross(c, a, q) >= 0,
          )
        );
      });
      if (ear < 0) ear = 0;
      const a = rest[(ear + rest.length - 1) % rest.length],
        b = rest[ear],
        c = rest[(ear + 1) % rest.length];
      for (const z of [z0, z1])
        mesh.push([[...a, z], [...b, z], [...c, z], ink]);
      rest.splice(ear, 1);
    }
  }
  if (type === "bajo") {
    // 34-inch bass: long neck, stretched upper horn, split pickup, four big tuners
    extrude(
      [
        [-3.3, 0.02],
        [-3.18, -0.58],
        [-2.8, -0.87],
        [-2.35, -0.77],
        [-1.95, -0.61],
        [-1.5, -0.7],
        [-1, -0.91],
        [-0.5, -0.98],
        [-0.36, -0.84],
        [-0.62, -0.66],
        [-0.98, -0.47],
        [-1.12, -0.2],
        [-1.12, 0.2],
        [-1.08, 0.49],
        [-0.86, 0.7],
        [-0.92, 0.89],
        [-1.25, 0.89],
        [-1.75, 0.66],
        [-2.25, 0.8],
        [-2.75, 0.98],
        [-3.16, 0.68],
      ],
      -0.16,
      0.16,
      1.2,
      5,
    );
    box(0.35, 0, 0.17, 3.4, 0.36, 0.18, 2);
    for (let i = 1; i < 16; i++)
      box(2.05 - 4.1 * (1 - 2 ** (-i / 12)), 0, 0.27, 0.036, 0.36, 0.03, 0.75);
    extrude(
      [
        [2.02, 0.2],
        [2.02, -0.2],
        [2.2, -0.34],
        [3.1, -0.4],
        [3.34, -0.24],
        [3.24, 0.02],
        [2.9, 0.12],
        [2.4, 0.26],
      ],
      0,
      0.14,
      1.2,
      4,
    );
    for (let i = 0; i < 4; i++) {
      const x = 2.3 + i * 0.27;
      box(x, -0.44, 0.07, 0.06, 0.2, 0.06, 2);
      ball(x, -0.62, 0.07, 0.1, 0.14, 0.05, 2);
      ball(x, -0.14, 0.17, 0.07, 0.07, 0.06, 2);
      // Strings run from the bridge to the end of the fretboard
      box(-2.08, -0.225 + i * 0.15, 0.3, 1.5, 0.068, 0.035, 2);
    }
    box(-1.88, -0.14, 0.2, 0.24, 0.4, 0.12, 2);
    box(-2.12, 0.17, 0.2, 0.24, 0.4, 0.12, 2);
    box(-2.86, 0, 0.22, 0.2, 0.62, 0.12, 2);
    for (let i = 0; i < 2; i++)
      ball(-2.36 - i * 0.3, 0.58 + i * 0.07, 0.2, 0.09, 0.09, 0.07, 2);
  } else if (type === "impresora") {
    // Bed-slinger with a half-printed bracket
    box(0, 1.22, 0.05, 2.5, 0.3, 1.7, 0.8);
    box(0.72, 1.2, 0.94, 0.72, 0.24, 0.1, 2);
    box(0, 0.98, 0.1, 0.5, 0.12, 2.3, 0.5);
    box(0, 0.86, 0.1, 2, 0.08, 2.05, 0.42);
    for (const x of [-1.22, 1.22]) {
      box(x, -0.17, -0.25, 0.2, 2.5, 0.26, 1.1);
      box(x * 0.87, -0.17, -0.12, 0.05, 2.3, 0.05, 2);
    }
    box(0, -1.45, -0.25, 2.64, 0.2, 0.26, 1.1);
    box(0, -0.24, -0.05, 2.3, 0.2, 0.14, 1.1);
    box(0.45, -0.2, 0.16, 0.5, 0.56, 0.36, 1);
    box(0.45, -0.18, 0.36, 0.26, 0.26, 0.05, 2);
    box(0.45, 0.16, 0.16, 0.12, 0.18, 0.12, 2);
    box(0, 0.75, 0.2, 1.2, 0.14, 0.7, 1.3);
    box(-0.45, 0.48, 0.2, 0.3, 0.42, 0.7, 1.3);
    box(0.45, 0.48, 0.2, 0.3, 0.42, 0.7, 1.3);
    surface(
      (u, v) => {
        const r = 0.43 + 0.13 * Math.cos(v * tau);
        return [
          -0.5 + 0.2 * Math.sin(v * tau),
          -1.98 + r * Math.sin(u * tau),
          -0.25 + r * Math.cos(u * tau),
        ];
      },
      0.8,
      40,
      12,
    );
    box(-0.5, -1.72, -0.25, 0.12, 0.5, 0.12, 0.6);
  } else if (type === "raspberry") {
    // Pi 3B: GPIO on the far edge, USB and Ethernet on the right
    box(0, 0, 0, 3.4, 0.1, 2.24, 0.62);
    for (let i = 0; i < 20; i++)
      for (let j = 0; j < 2; j++)
        box(-1.42 + i * 0.105, -0.2, -0.98 + j * 0.12, 0.055, 0.3, 0.055, 2);
    box(-0.42, -0.1, -0.14, 0.58, 0.12, 0.58, 2);
    box(0.36, -0.09, 0.02, 0.44, 0.1, 0.44, 0.4);
    for (const z of [-0.72, -0.02]) {
      box(1.38, -0.36, z, 0.76, 0.62, 0.54, 1);
      for (const y of [-0.49, -0.22]) box(1.77, y, z, 0.03, 0.13, 0.4, 2);
    }
    box(1.32, -0.32, 0.72, 0.88, 0.54, 0.62, 0.86);
    box(1.77, -0.3, 0.72, 0.03, 0.3, 0.36, 2);
    box(-0.5, -0.14, 0.96, 0.58, 0.2, 0.42, 1);
    box(-0.5, -0.14, 1.18, 0.42, 0.1, 0.03, 2);
    box(-1.32, -0.1, 1.02, 0.32, 0.12, 0.26, 1);
    box(0.12, -0.18, 0.76, 0.1, 0.24, 0.82, 0.36);
    box(-1.52, -0.14, 0, 0.1, 0.18, 0.82, 0.36);
    box(0.5, -0.13, 1.02, 0.26, 0.18, 0.46, 2);
    for (const x of [-1.58, 0.78])
      for (const z of [-1, 1]) ball(x, -0.05, z, 0.08, 0.03, 0.08, 2);
  } else if (type === "sinte") {
    // Two-octave keyboard, knobs and a waveform display
    box(0, 0, 0, 3.7, 0.42, 2.2, 0.72);
    for (let i = 0; i < 14; i++) {
      box(-1.62 + i * 0.249, -0.26, 0.5, 0.215, 0.16, 1.08);
      if (![2, 6].includes(i % 7) && i < 13)
        box(-1.495 + i * 0.249, -0.38, 0.26, 0.13, 0.16, 0.62, 2);
    }
    box(-1.1, -0.23, -0.57, 1.1, 0.06, 0.66, 0.3);
    for (let i = 0; i < 16; i++)
      box(
        -1.53 + i * 0.057,
        -0.28,
        -0.57 + 0.2 * Math.sin((i / 15) * tau * 1.5),
        0.07,
        0.03,
        0.09,
        2,
      );
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 2; j++)
        ball(
          -0.2 + i * 0.41,
          -0.29,
          -0.8 + j * 0.42,
          0.13,
          0.17,
          0.13,
          j ? 1 : 2,
        );
  } else if (type === "frame") {
    for (const x of [-1, 1])
      for (const z of [-1, 1]) {
        box(x, 0, z, 0.17, 2.2, 0.17);
        box(0, x, z, 2.17, 0.17, 0.17);
        box(x, z, 0, 0.17, 0.17, 2.1);
      }
    box(0, 0.63, 0, 1.8, 0.14, 1.83, 0.65);
    box(0, -0.35, 0, 2, 0.1, 0.1, 2);
    box(0.25, -0.25, 0, 0.53, 0.45, 0.58);
    box(0.25, 0.05, 0, 0.16, 0.2, 0.16, 2);
  } else if (type === "sampler") {
    box(0, 0, 0, 3.35, 0.64, 2.28, 0.78);
    box(-0.84, -0.34, -0.16, 1.35, 0.09, 0.68, 0);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 3; i++)
        box(0.29 + i * 0.52, -0.43, -0.41 + j * 0.54, 0.46, 0.21, 0.46);
    for (let i = 0; i < 14; i++)
      ball(-1.45 + i * 0.218, -0.39, -0.9, 0.072, 0.095, 0.07, 2);
    for (let i = 0; i < 2; i++)
      ball(-1.15 + i * 0.65, -0.4, 0.61, 0.18, 0.21, 0.18, 0.45);
    for (let i = 0; i < 9; i++)
      box(
        -1.35 + i * 0.13,
        -0.394,
        -0.16,
        0.06,
        0.02,
        0.1 + 0.32 * Math.abs(Math.sin(i)),
        2,
      );
  }
  return mesh;
}
const meshes = new Map();
function renderer(canvas) {
  const ctx = canvas.getContext("2d");
  const cols = canvas.width / 8,
    rows = canvas.height / 12;
  const depth = new Float32Array(cols * rows),
    tones = new Uint8Array(depth.length);
  const ramp = "  .:-=+*x%#@█";
  const color = getComputedStyle(canvas).color;
  // Rasterize the glyphs once so animation needs no per-frame font layout.
  const sheet = document.createElement("canvas");
  sheet.width = 8 * (ramp.length + 1);
  sheet.height = 12;
  const glyph = sheet.getContext("2d");
  glyph.font = "bold 13px monospace";
  for (let i = 1; i <= ramp.length; i++) {
    glyph.fillStyle = i === ramp.length ? "#2b211a" : color;
    glyph.globalAlpha = Math.min(1, 0.56 + i * 0.047);
    glyph.fillText(ramp[i] || "█", i * 8, 10);
  }
  return (type, yaw, pitch, roll = 0) => {
    if (!meshes.has(type)) meshes.set(type, geometry(type));
    const scale =
      (rows * 12) /
      {
        bajo: 5.1,
        impresora: 4.55,
        raspberry: 3.2,
        sinte: 3.2,
        frame: 3.85,
        sampler: 3.12,
      }[type];
    const cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      cp = Math.cos(pitch),
      sp = Math.sin(pitch),
      cr = Math.cos(roll),
      sr = Math.sin(roll);
    function project([x, y, z]) {
      if (type === "impresora") y += 0.42;
      const a = x * cy + z * sy,
        b = z * cy - x * sy,
        c = y * cp + b * sp;
      return [
        cols / 2 + ((a * cr - c * sr) * scale) / 8,
        rows / 2 + ((c * cr + a * sr) * scale) / 12,
        (b * cp - y * sp) * scale,
      ];
    }
    depth.fill(-Infinity);
    for (const [a, b, c, ink] of meshes.get(type)) {
      const [x, y, z] = project(a),
        [x1, y1, z1] = project(b),
        [x2, y2, z2] = project(c);
      const u = x1 - x,
        v = y1 - y,
        m = x2 - x,
        n = y2 - y,
        det = u * n - v * m;
      if (Math.abs(det) < 0.00001) continue;
      const dx = ((z1 - z) * n - (z2 - z) * v) / det / 8,
        dy = ((z2 - z) * u - (z1 - z) * m) / det / 12;
      const light = (0.62 + 0.52 * dx + 0.64 * dy) / Math.hypot(1, dx, dy);
      const tone =
        ink === 2
          ? ramp.length
          : Math.max(0, Math.min(11, Math.round((5.65 + 6.6 * light) * ink)));
      const left = Math.max(0, Math.ceil(Math.min(x, x1, x2))),
        right = Math.min(cols - 1, Math.max(x, x1, x2));
      const bottom = Math.min(rows - 1, Math.max(y, y1, y2));
      for (
        let j = Math.max(0, Math.ceil(Math.min(y, y1, y2)));
        j <= bottom;
        j++
      )
        for (let i = left; i <= right; i++) {
          const s = ((i - x) * n - (j - y) * m) / det,
            t = ((j - y) * u - (i - x) * v) / det;
          if (s < -0.00001 || t < -0.00001 || s + t > 1.00001) continue;
          const k = j * cols + i,
            d = z + s * (z1 - z) + t * (z2 - z);
          if (d > depth[k]) {
            depth[k] = d;
            tones[k] =
              tone === ramp.length
                ? tone
                : Math.min(
                    12,
                    tone + (tone > 2 && (i * 3 + j * 5) % 7 < 2 ? 1 : 0),
                  );
          }
        }
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let k = 0; k < depth.length; k++) {
      if (!Number.isFinite(depth[k]) || tones[k] < 2) continue;
      ctx.drawImage(
        sheet,
        tones[k] * 8,
        0,
        8,
        12,
        (k % cols) * 8,
        Math.floor(k / cols) * 12,
        8,
        12,
      );
    }
  };
}
const canvas = document.querySelector("figure canvas");
const draw = renderer(canvas);
const motion = document.querySelector("#motion");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const models = [
  { name: "bajo", label: "Bajo eléctrico", yaw: 0.06, pitch: 0.2, roll: -0.46 },
  { name: "impresora", label: "Impresora 3D", yaw: -0.4, pitch: 0.36 },
  { name: "raspberry", label: "Raspberry Pi", yaw: -0.45, pitch: 0.8 },
  { name: "sampler", label: "Sampler", yaw: 0.42, pitch: 0.72 },
];
let model = 0,
  angle = 0,
  last = 0,
  frame,
  visible = false,
  playing = !reduced.matches,
  drag = null,
  turn = 0,
  tilt = 0;
function render() {
  const { name, yaw, pitch, roll } = models[model];
  draw(
    name,
    yaw + turn + 0.34 * Math.sin(angle),
    pitch + tilt + 0.06 * Math.cos(angle),
    roll,
  );
}
function tick(now) {
  if (now - last > 48) {
    angle += Math.min(100, now - last) * 0.00072;
    last = now;
    render();
  }
  frame = requestAnimationFrame(tick);
}
function update() {
  cancelAnimationFrame(frame);
  motion.textContent = playing ? "Pausar" : "Animar";
  motion.setAttribute(
    "aria-label",
    playing ? "Pausar animación" : "Animar modelo",
  );
  if (visible && playing && !document.hidden && !drag)
    frame = requestAnimationFrame(tick);
}
function change(step) {
  model = (model + step + models.length) % models.length;
  angle = turn = tilt = 0;
  document.querySelector("#model-name").textContent = models[model].name;
  canvas.setAttribute("aria-label", models[model].label + " en ASCII 3D");
  render();
}
document.querySelector("figcaption").hidden = false;
document.querySelector("#prev-model").onclick = () => change(-1);
document.querySelector("#next-model").onclick = () => change(1);
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  drag = { x: e.clientX, y: e.clientY, turn, tilt };
  update();
};
canvas.onpointermove = (e) => {
  if (!drag) return;
  turn = drag.turn + (e.clientX - drag.x) * 0.012;
  tilt = Math.min(
    0.62,
    Math.max(-0.62, drag.tilt + (e.clientY - drag.y) * 0.007),
  );
  render();
};
canvas.onlostpointercapture = () => {
  drag = null;
  update();
};
motion.onclick = () => {
  playing = !playing;
  update();
};
reduced.onchange = () => {
  playing = !reduced.matches;
  update();
};
document.addEventListener("visibilitychange", update);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  update();
}).observe(canvas);
render();
update();
document.querySelector(".features").classList.add("ascii");
for (const card of document.querySelectorAll("[data-model]")) {
  const type = card.dataset.model,
    paint = renderer(card);
  const [yaw, pitch, roll] = {
    frame: [-0.55, 0.37],
    bajo: [0.06, 0.2, -0.36],
    sinte: [-0.42, 0.75],
    sampler: [0.48, 0.65],
  }[type];
  paint(type, yaw, pitch, roll);
  card.onpointermove = (e) => {
    if (!reduced.matches && e.pointerType === "mouse")
      paint(
        type,
        yaw + 0.85 * (e.offsetX / card.clientWidth - 0.5),
        pitch + 0.45 * (e.offsetY / card.clientHeight - 0.5),
        roll,
      );
  };
  card.onpointerleave = () => paint(type, yaw, pitch, roll);
}
const mode = document.querySelector("#mode");
mode.hidden = false;
mode.onclick = () => {
  const ascii = document.querySelector(".features").classList.toggle("ascii");
  mode.textContent = ascii ? "Ver imágenes" : "Ver ASCII";
  mode.setAttribute("aria-pressed", String(!ascii));
};
