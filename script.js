// Animated night sky: stars, city skyline silhouettes, flying delta-wing drones, explosions, and air-defense tracers
(function () {
  const canvas = document.getElementById("sky-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let w = 0;
  let h = 0;
  const stars = [];
  const buildings = [];
  const drones = [];
  const tracers = [];
  const explosions = [];
  const sparks = [];

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    initStars();
    initCity();
  }

  function initStars() {
    stars.length = 0;
    const count = Math.min(90, Math.floor((w * h) / 14000));
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h * 0.75,
        r: Math.random() * 1.4 + 0.4,
        a: Math.random() * 0.6 + 0.2,
        speed: Math.random() * 0.004 + 0.001,
      });
    }
  }

  function initCity() {
    buildings.length = 0;
    let x = 0;
    while (x < w) {
      const bw = 38 + Math.random() * 58;
      const bh = 45 + Math.random() * 95;
      const windows = [];
      const cols = Math.max(2, Math.floor((bw - 10) / 12));
      const rows = Math.max(2, Math.floor((bh - 14) / 16));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (Math.random() < 0.45) {
            windows.push({
              ox: 8 + c * 12,
              oy: 10 + r * 16,
              lit: true,
              warm: Math.random() < 0.7,
            });
          }
        }
      }
      buildings.push({ x, w: bw, h: bh, windows, hitFlash: 0 });
      x += bw + Math.random() * 8 - 2;
    }
  }

  function spawnDrone() {
    if (buildings.length === 0) return;
    const targetB = buildings[Math.floor(Math.random() * buildings.length)];
    const targetX = targetB.x + targetB.w * (0.25 + Math.random() * 0.5);
    const targetY = h - targetB.h + 4;
    const fromLeft = Math.random() < 0.5;
    const startX = fromLeft ? -40 : w + 40;
    const startY = h * (0.05 + Math.random() * 0.38);
    const dx = targetX - startX;
    const dy = targetY - startY;
    const dist = Math.hypot(dx, dy) || 1;
    const speed = 2.0 + Math.random() * 1.4;

    drones.push({
      x: startX,
      y: startY,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      angle: Math.atan2(dy, dx),
      targetX,
      targetY,
      building: targetB,
      trail: [],
    });
  }

  function spawnTracer() {
    const fromLeft = Math.random() < 0.5;
    const startX = fromLeft ? w * (0.08 + Math.random() * 0.25) : w * (0.67 + Math.random() * 0.25);
    const startY = h + 10;
    const targetX = w * (0.25 + Math.random() * 0.5);
    const targetY = h * (0.08 + Math.random() * 0.35);
    const dx = targetX - startX;
    const dy = targetY - startY;
    const len = Math.hypot(dx, dy) || 1;
    tracers.push({
      x: startX,
      y: startY,
      vx: (dx / len) * (5 + Math.random() * 2),
      vy: (dy / len) * (5 + Math.random() * 2),
      color: fromLeft ? "0, 212, 255" : "255, 77, 46",
      life: 0,
      maxLife: 85 + Math.random() * 35,
    });
  }

  function createExplosion(x, y, building) {
    explosions.push({
      x,
      y,
      r: 4,
      maxR: 46 + Math.random() * 28,
      life: 0,
      maxLife: 48,
    });

    if (building) {
      building.hitFlash = 1;
      for (const win of building.windows) {
        if (Math.random() < 0.35) win.lit = false;
      }
    }

    const sparkCount = 16 + Math.floor(Math.random() * 10);
    for (let i = 0; i < sparkCount; i++) {
      const a = -Math.PI + Math.random() * Math.PI;
      const sp = 1 + Math.random() * 3.8;
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.8,
        life: 0,
        maxLife: 32 + Math.random() * 28,
        size: 1.5 + Math.random() * 2.2,
      });
    }
  }

  function drawDrone(d) {
    // Faint exhaust trail
    if (d.trail.length > 1) {
      ctx.strokeStyle = "rgba(255, 140, 66, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(d.trail[0].x, d.trail[0].y);
      for (let i = 1; i < d.trail.length; i++) {
        ctx.lineTo(d.trail[i].x, d.trail[i].y);
      }
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.rotate(d.angle);

    // Delta-wing silhouette (stylized Shahed drone)
    ctx.fillStyle = "rgba(18, 28, 48, 0.95)";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-10, -10);
    ctx.lineTo(-7, 0);
    ctx.lineTo(-10, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Small tail glow
    ctx.fillStyle = "rgba(255, 105, 45, 0.85)";
    ctx.beginPath();
    ctx.arc(-8, 0, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawCity() {
    for (const b of buildings) {
      const top = h - b.h;
      ctx.fillStyle = "#04070e";
      ctx.fillRect(b.x, top, b.w, b.h);

      if (b.hitFlash > 0) {
        ctx.fillStyle = `rgba(255, 95, 35, ${(b.hitFlash * 0.28).toFixed(3)})`;
        ctx.fillRect(b.x, top, b.w, b.h);
        b.hitFlash = Math.max(0, b.hitFlash - 0.025);
      }

      for (const win of b.windows) {
        if (!win.lit) continue;
        ctx.fillStyle = win.warm
          ? "rgba(255, 204, 102, 0.35)"
          : "rgba(125, 211, 252, 0.28)";
        ctx.fillRect(b.x + win.ox, top + win.oy, 5, 8);
      }
    }
  }

  let tick = 0;
  function draw() {
    ctx.clearRect(0, 0, w, h);

    // Stars
    for (const s of stars) {
      s.a += s.speed;
      const alpha = 0.2 + 0.45 * Math.abs(Math.sin(s.a));
      ctx.fillStyle = `rgba(226, 232, 240, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    tick++;
    if (tick % 110 === 0 && drones.length < 5) spawnDrone();
    if (tick % 85 === 0) spawnTracer();

    // Air-defense tracers
    for (let i = tracers.length - 1; i >= 0; i--) {
      const t = tracers[i];
      t.x += t.vx;
      t.y += t.vy;
      t.life++;

      const progress = t.life / t.maxLife;
      const alpha = (1 - progress) * 0.55;
      const tailX = t.x - t.vx * 16;
      const tailY = t.y - t.vy * 16;

      const grad = ctx.createLinearGradient(tailX, tailY, t.x, t.y);
      grad.addColorStop(0, `rgba(${t.color}, 0)`);
      grad.addColorStop(1, `rgba(${t.color}, ${alpha.toFixed(3)})`);

      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(t.x, t.y);
      ctx.stroke();

      if (t.life >= t.maxLife || t.y < -40) {
        tracers.splice(i, 1);
      }
    }

    // Flying drones
    for (let i = drones.length - 1; i >= 0; i--) {
      const d = drones[i];
      d.trail.push({ x: d.x, y: d.y });
      if (d.trail.length > 18) d.trail.shift();

      d.x += d.vx;
      d.y += d.vy;

      drawDrone(d);

      const dist = Math.hypot(d.targetX - d.x, d.targetY - d.y);
      if (dist < 10 || d.y >= d.targetY) {
        createExplosion(d.targetX, d.targetY, d.building);
        drones.splice(i, 1);
      }
    }

    // City skyline
    drawCity();

    // Explosions
    for (let i = explosions.length - 1; i >= 0; i--) {
      const ex = explosions[i];
      ex.life++;
      const p = ex.life / ex.maxLife;
      const r = ex.maxR * Math.sin(p * Math.PI * 0.65);
      const alpha = (1 - p) * 0.85;

      const grad = ctx.createRadialGradient(ex.x, ex.y, r * 0.1, ex.x, ex.y, r);
      grad.addColorStop(0, `rgba(255, 240, 170, ${alpha.toFixed(3)})`);
      grad.addColorStop(0.45, `rgba(255, 110, 35, ${(alpha * 0.8).toFixed(3)})`);
      grad.addColorStop(1, "rgba(255, 45, 20, 0)");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(ex.x, ex.y, r, 0, Math.PI * 2);
      ctx.fill();

      // Shockwave ring
      ctx.strokeStyle = `rgba(255, 190, 120, ${((1 - p) * 0.35).toFixed(3)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(ex.x, ex.y, ex.maxR * p * 1.35, 0, Math.PI * 2);
      ctx.stroke();

      if (ex.life >= ex.maxLife) {
        explosions.splice(i, 1);
      }
    }

    // Sparks / embers
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.09;
      sp.life++;
      const alpha = (1 - sp.life / sp.maxLife) * 0.9;
      ctx.fillStyle = `rgba(255, 175, 70, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
      ctx.fill();

      if (sp.life >= sp.maxLife) {
        sparks.splice(i, 1);
      }
    }

    requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  resize();
  spawnDrone();
  spawnTracer();
  draw();
})();

// Copy Discord invite link button
(function () {
  const btn = document.getElementById("copy-btn");
  const toast = document.getElementById("copy-toast");
  if (!btn || !toast) return;

  btn.addEventListener("click", async () => {
    const invite = btn.dataset.invite || "https://discord.gg/vN5NzPpPE";
    try {
      await navigator.clipboard.writeText(invite);
      toast.textContent = "Ссылка скопирована: " + invite;
    } catch {
      toast.textContent = invite;
    }
    setTimeout(() => {
      toast.textContent = "";
    }, 3000);
  });
})();

// Live Discord server member & online counts
(function () {
  const INVITE_CODE = "vN5NzPpPE";
  const pillOnline = document.getElementById("pill-online");
  const pillMembers = document.getElementById("pill-members");
  const onlineCount = document.getElementById("online-count");
  const memberCount = document.getElementById("member-count");

  function pluralRu(n, one, few, many) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
  }

  async function updateDiscordStats() {
    try {
      const res = await fetch(`https://discord.com/api/v9/invites/${INVITE_CODE}?with_counts=true`);
      if (!res.ok) return;
      const data = await res.json();
      const online = data.approximate_presence_count;
      const members = data.approximate_member_count;

      if (typeof online === "number") {
        if (pillOnline) pillOnline.textContent = `${online} в сети`;
        if (onlineCount) onlineCount.textContent = online;
      }
      if (typeof members === "number") {
        const word = pluralRu(members, "участник", "участника", "участников");
        if (pillMembers) pillMembers.textContent = `${members} ${word}`;
        if (memberCount) memberCount.textContent = members;
      }
    } catch {
      // Keep fallback values if API is unreachable
    }
  }

  updateDiscordStats();
  setInterval(updateDiscordStats, 60000);
})();
