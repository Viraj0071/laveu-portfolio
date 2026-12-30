/* Lightweight zero-dependency Canvas 3D renderer for real Blockbench (.bbmodel) cosmetics */
(function () {
  const canvas = document.getElementById('cosmetic-canvas');
  if (!canvas || !window.COSMETIC_MODELS || !window.COSMETIC_MODELS.length) return;

  const ctx = canvas.getContext('2d');
  const titleEl = document.getElementById('viewer-model-name');
  const metaEl = document.getElementById('viewer-model-meta');
  const spinBtn = document.getElementById('viewer-spin-btn');
  const resetBtn = document.getElementById('viewer-reset-btn');
  const listEl = document.getElementById('model-list');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const MODELS = window.COSMETIC_MODELS;
  const CATALOG = window.COSMETICS_CATALOG || [];
  const catalogById = Object.fromEntries(CATALOG.map((c) => [c.id, c]));

  const DEG = Math.PI / 180;

  function rotX(v, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
  }
  function rotY(v, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
  }
  function rotZ(v, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
  }

  function hexToRgb(hex) {
    const clean = (hex || '#34d399').replace('#', '');
    const num = parseInt(clean, 16);
    if (Number.isNaN(num)) return [52, 211, 153];
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  // Face vertex index layout matching Blockbench cube faces
  const FACE_DEFS = [
    { name: 'north', idx: [0, 1, 2, 3] }, // -Z
    { name: 'south', idx: [5, 4, 7, 6] }, // +Z
    { name: 'east', idx: [1, 5, 6, 2] },  // +X
    { name: 'west', idx: [4, 0, 3, 7] },  // -X
    { name: 'up', idx: [3, 2, 6, 7] },    // +Y
    { name: 'down', idx: [4, 5, 1, 0] }   // -Y
  ];

  function buildMesh(model) {
    const quads = [];
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

    for (const cube of model.cubes) {
      const [x1, y1, z1] = cube.f;
      const [x2, y2, z2] = cube.t;
      const [ox, oy, oz] = cube.o || [0, 0, 0];
      const [rx, ry, rz] = (cube.r || [0, 0, 0]).map((d) => d * DEG);

      const verts = [
        [x1, y1, z1], [x2, y1, z1], [x2, y2, z1], [x1, y2, z1],
        [x1, y1, z2], [x2, y1, z2], [x2, y2, z2], [x1, y2, z2]
      ].map((v) => {
        let p = [v[0] - ox, v[1] - oy, v[2] - oz];
        // Blockbench Euler rotation order: X, Y, Z around origin
        if (rz) p = rotZ(p, rz);
        if (ry) p = rotY(p, ry);
        if (rx) p = rotX(p, rx);
        p = [p[0] + ox, p[1] + oy, p[2] + oz];
        if (p[0] < minX) minX = p[0];
        if (p[1] < minY) minY = p[1];
        if (p[2] < minZ) minZ = p[2];
        if (p[0] > maxX) maxX = p[0];
        if (p[1] > maxY) maxY = p[1];
        if (p[2] > maxZ) maxZ = p[2];
        return p;
      });

      for (const fd of FACE_DEFS) {
        const colHex = (cube.fc && cube.fc[fd.name]) || cube.c || '#34d399';
        quads.push({
          pts: fd.idx.map((i) => verts[i]),
          rgb: hexToRgb(colHex)
        });
      }
    }

    const cx = (minX + maxX) * 0.5;
    const cy = (minY + maxY) * 0.5;
    const cz = (minZ + maxZ) * 0.5;
    const extent = Math.max(maxX - minX, maxY - minY, maxZ - minZ, 1);

    for (const q of quads) {
      q.pts = q.pts.map((p) => [p[0] - cx, p[1] - cy, p[2] - cz]);
    }

    return { quads, extent };
  }

  const meshes = MODELS.map(buildMesh);
  let activeIndex = 0;
  let yaw = 0.55;
  let pitch = -0.24;
  let zoom = 1;
  let autoSpin = !reducedMotion;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let width = 600;
  let height = 430;
  let rafId = null;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(260, rect.width);
    height = Math.max(260, rect.height);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function norm3(v) {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  }

  const keyLight = norm3([0.55, 0.72, 0.65]);
  const fillLight = norm3([-0.7, 0.25, 0.35]);

  function drawFrame(now) {
    if (autoSpin && !dragging) {
      yaw += 0.0085;
    }

    const bob = reducedMotion ? 0 : Math.sin(now * 0.002) * 4;
    ctx.clearRect(0, 0, width, height);

    // Subtle ground pedestal ring
    const gy = height * 0.5 + Math.min(width, height) * 0.34;
    const rxRing = Math.min(width, height) * 0.26;
    ctx.save();
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(width * 0.5, gy, rxRing, rxRing * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();

    const grad = ctx.createRadialGradient(width * 0.5, gy, 4, width * 0.5, gy, rxRing * 0.9);
    grad.addColorStop(0, 'rgba(52, 211, 153, 0.14)');
    grad.addColorStop(1, 'rgba(52, 211, 153, 0)');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();

    const mesh = meshes[activeIndex];
    const scale = (Math.min(width, height) * 0.62 * zoom) / mesh.extent;
    const focal = 560;
    const projected = [];

    for (const q of mesh.quads) {
      const rp = q.pts.map((p) => {
        const py = rotY(p, yaw);
        return rotX(py, pitch);
      });

      // Normal vector
      const ux = rp[1][0] - rp[0][0], uy = rp[1][1] - rp[0][1], uz = rp[1][2] - rp[0][2];
      const vx = rp[2][0] - rp[0][0], vy = rp[2][1] - rp[0][1], vz = rp[2][2] - rp[0][2];
      const n = norm3([
        uy * vz - uz * vy,
        uz * vx - ux * vz,
        ux * vy - uy * vx
      ]);

      // Average depth
      const zAvg = (rp[0][2] + rp[1][2] + rp[2][2] + rp[3][2]) * 0.25;
      // Double-sided lighting so thin wing blades never vanish
      const ndl1 = Math.abs(n[0] * keyLight[0] + n[1] * keyLight[1] + n[2] * keyLight[2]);
      const ndl2 = Math.abs(n[0] * fillLight[0] + n[1] * fillLight[1] + n[2] * fillLight[2]);
      const shade = 0.42 + ndl1 * 0.55 + ndl2 * 0.22;

      const pts2d = rp.map((p) => {
        const zWorld = p[2] * scale;
        const persp = focal / Math.max(120, focal - zWorld);
        return [
          width * 0.5 + p[0] * scale * persp,
          height * 0.49 + bob - p[1] * scale * persp
        ];
      });

      projected.push({ pts2d, zAvg, rgb: q.rgb, shade });
    }

    projected.sort((a, b) => a.zAvg - b.zAvg);

    for (const f of projected) {
      const r = Math.min(255, Math.round(f.rgb[0] * f.shade));
      const g = Math.min(255, Math.round(f.rgb[1] * f.shade));
      const b = Math.min(255, Math.round(f.rgb[2] * f.shade));
      ctx.beginPath();
      ctx.moveTo(f.pts2d[0][0], f.pts2d[0][1]);
      ctx.lineTo(f.pts2d[1][0], f.pts2d[1][1]);
      ctx.lineTo(f.pts2d[2][0], f.pts2d[2][1]);
      ctx.lineTo(f.pts2d[3][0], f.pts2d[3][1]);
      ctx.closePath();
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.lineWidth = 0.65;
      ctx.stroke();
    }

    rafId = requestAnimationFrame(drawFrame);
  }

  function selectModel(idx) {
    activeIndex = idx;
    const m = MODELS[idx];
    const info = catalogById[m.id] || {};
    if (titleEl) titleEl.textContent = info.name || m.name;
    if (metaEl) {
      metaEl.textContent = `${info.category || 'Cosmetic'} · bone: ${info.bone || 'body'} · ${m.count} cubes`;
    }
    if (listEl) {
      listEl.querySelectorAll('.model-btn').forEach((btn, i) => {
        btn.classList.toggle('is-active', i === idx);
        btn.setAttribute('aria-pressed', i === idx ? 'true' : 'false');
      });
    }
    if (window.playUiTick) window.playUiTick();
  }

  // Render model switcher list
  if (listEl) {
    listEl.innerHTML = MODELS.map((m, i) => {
      const info = catalogById[m.id] || {};
      const rarity = (info.rarity || 'Rare').toLowerCase();
      return `
        <button type="button" class="model-btn${i === 0 ? ' is-active' : ''}" data-model-idx="${i}" aria-pressed="${i === 0 ? 'true' : 'false'}">
          <div>
            <div class="model-btn-title">${info.name || m.name}</div>
            <div class="model-btn-meta">${info.category || 'Model'} · ${m.count} cubes · ${info.bone || 'body'}</div>
          </div>
          <span class="rarity-dot rarity-${rarity}">${info.rarity || 'Rare'}</span>
        </button>
      `;
    }).join('');

    listEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.model-btn');
      if (!btn) return;
      selectModel(Number(btn.dataset.modelIdx));
    });
  }

  // Pointer orbit controls
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    yaw += dx * 0.011;
    pitch = clamp(pitch - dy * 0.009, -1.25, 1.25);
  });

  function stopDrag() {
    dragging = false;
  }
  canvas.addEventListener('pointerup', stopDrag);
  canvas.addEventListener('pointercancel', stopDrag);

  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      zoom = clamp(zoom - e.deltaY * 0.0009, 0.72, 1.75);
    },
    { passive: false }
  );

  canvas.addEventListener('dblclick', () => {
    yaw = 0.55;
    pitch = -0.24;
    zoom = 1;
  });

  if (spinBtn) {
    spinBtn.setAttribute('aria-pressed', autoSpin ? 'true' : 'false');
    spinBtn.addEventListener('click', () => {
      autoSpin = !autoSpin;
      spinBtn.setAttribute('aria-pressed', autoSpin ? 'true' : 'false');
      spinBtn.textContent = autoSpin ? 'Spin: On' : 'Spin: Off';
      if (window.playUiTick) window.playUiTick();
    });
    spinBtn.textContent = autoSpin ? 'Spin: On' : 'Spin: Off';
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      yaw = 0.55;
      pitch = -0.24;
      zoom = 1;
      if (window.playUiTick) window.playUiTick();
    });
  }

  // Render filterable 39-item cosmetics catalog strip
  const catalogGrid = document.getElementById('catalog-chips');
  const catalogPills = document.getElementById('catalog-pills');
  function renderCatalog(rarityFilter) {
    if (!catalogGrid) return;
    const filtered =
      rarityFilter === 'All'
        ? CATALOG
        : CATALOG.filter((item) => item.rarity.toLowerCase() === rarityFilter.toLowerCase());
    catalogGrid.innerHTML = filtered
      .map(
        (item) =>
          `<span class="catalog-chip">${item.name}<span class="el-count">${item.elements}el</span></span>`
      )
      .join('');
  }
  if (catalogPills) {
    catalogPills.addEventListener('click', (e) => {
      const btn = e.target.closest('.mini-pill');
      if (!btn) return;
      catalogPills.querySelectorAll('.mini-pill').forEach((p) => {
        p.classList.toggle('is-active', p === btn);
        p.setAttribute('aria-pressed', p === btn ? 'true' : 'false');
      });
      renderCatalog(btn.dataset.rarity);
      if (window.playUiTick) window.playUiTick();
    });
  }

  renderCatalog('All');
  resize();
  selectModel(0);
  window.addEventListener('resize', resize);
  rafId = requestAnimationFrame(drawFrame);

  window.addEventListener('pagehide', () => {
    if (rafId) cancelAnimationFrame(rafId);
  });
})();
