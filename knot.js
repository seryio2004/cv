// Sweep a sphere along a trefoil, keeping the nearest surface at each character.
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const motion = document.querySelector("#motion");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const cols = 132,
  rows = 75;
const depth = new Float32Array(cols * rows);
const light = new Float32Array(depth.length);
const path = Array.from({ length: 500 }, (_, i) => {
  const t = (i * Math.PI) / 250;
  return [
    Math.sin(t) + 2 * Math.sin(2 * t),
    Math.cos(t) - 2 * Math.cos(2 * t),
    -Math.sin(3 * t),
  ];
});
// Ease back to the automatic rotation when the pointer leaves the canvas.
let targetYaw = 0,
  targetTilt = 0,
  yaw = 0,
  pitch = 0;
canvas.addEventListener("pointermove", (event) => {
  if (event.pointerType === "touch" || !playing || reduced.matches) return;
  const rect = canvas.getBoundingClientRect();
  targetYaw = ((event.clientX - rect.left) / rect.width - 0.5) * 1.3;
  targetTilt = ((event.clientY - rect.top) / rect.height - 0.5) * 0.85;
});
canvas.addEventListener("pointerleave", () => {
  targetYaw = targetTilt = 0;
});

function draw(angle) {
  depth.fill(-Infinity);
  const cos = Math.cos(angle),
    sin = Math.sin(angle);
  const radius = 10;
  // Tilt the knot in depth and center its projected bounds as it turns.
  const tilt = 0.34 * Math.sin(2 * angle) + pitch;
  const projected = path.map(([x, y, z]) => {
    const v = x * sin + y * cos;
    return [
      x * cos - y * sin,
      v * Math.cos(tilt) - z * Math.sin(tilt),
      v * Math.sin(tilt) + z * Math.cos(tilt),
    ];
  });
  const xs = projected.map((point) => point[0]);
  const ys = projected.map((point) => point[1]);
  const midX = (Math.max(...xs) + Math.min(...xs)) / 2;
  const midY = (Math.max(...ys) + Math.min(...ys)) / 2;
  for (const [x, y, z] of projected) {
    const cx = 66 + 14.7 * (x - midX);
    const cy = 54 + 14.7 * (y - midY);
    const cz = 15 * z;
    for (
      let j = Math.ceil((cy - radius) / 1.5);
      j <= (cy + radius) / 1.5;
      j++
    ) {
      const dy = j * 1.5 - cy;
      for (let i = Math.ceil(cx - radius); i <= cx + radius; i++) {
        const dx = i - cx;
        const dz = Math.sqrt(radius * radius - dx * dx - dy * dy);
        const k = j * cols + i;
        if (cz + dz > depth[k]) {
          depth[k] = cz + dz;
          light[k] = (0.72 * dz - 0.42 * dx - 0.54 * dy) / radius;
        }
      }
    }
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = "bold 13px monospace";
  const ramp = " .:;+xX%#@";
  for (let k = 0; k < depth.length; k++) {
    if (!Number.isFinite(depth[k])) continue;
    const l = Math.max(
      0.13,
      Math.min(1, 0.35 + light[k] * 0.56 + depth[k] * 0.014),
    );
    ctx.fillStyle = "rgba(255,202,113," + (0.52 + 0.48 * l) + ")";
    ctx.fillText(
      ramp[Math.round(l * 9)],
      (k % cols) * 8,
      Math.floor(k / cols) * 12 + 10,
    );
  }
}
let angle = 0.49,
  last = 0,
  frame,
  visible = false,
  playing = !reduced.matches;
function animate(now) {
  if (now - last >= 32) {
    angle += Math.min(100, now - last) * 0.00014;
    yaw += (targetYaw - yaw) * 0.14;
    pitch += (targetTilt - pitch) * 0.14;
    draw(angle + yaw);
    last = now;
  }
  frame = requestAnimationFrame(animate);
}
function update() {
  cancelAnimationFrame(frame);
  motion.setAttribute(
    "aria-label",
    playing ? "Pausar animación" : "Reproducir animación",
  );
  motion
    .querySelector("path")
    .setAttribute("d", playing ? "M8 5v14m8-14v14" : "M7 5v14l11-7z");
  if (visible && playing && !document.hidden)
    frame = requestAnimationFrame(animate);
}
draw(angle);
motion.hidden = false;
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
