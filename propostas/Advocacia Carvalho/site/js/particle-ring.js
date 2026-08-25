/* Cena 3D: uma "cabeça pensante" feita de partículas, cercada de pilastras
   verticais (também de partículas) espalhadas pela tela, mais uma poeira
   ambiente preenchendo os espaços vazios. Em vez de girar os objetos
   individualmente, a CÂMERA orbita ao redor de tudo — assim a cabeça, as
   pilastras e a poeira se movem juntas, de forma fluida, acompanhando o
   mouse e também o scroll da página. Usa Three.js via CDN. */
(function () {
  const canvas = document.getElementById("particleRing");
  if (!canvas || typeof THREE === "undefined") return;
  const hero = canvas.closest(".hero");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch (e) { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(56, 1, 0.1, 100);
  const ORBIT_BASE_RADIUS = 7.2;
  camera.position.set(0, 0, ORBIT_BASE_RADIUS);

  const isMobile = window.innerWidth < 700;
  const COUNT = isMobile ? 4200 : 9000;
  const AMBIENT_COUNT = isMobile ? 1100 : 3000;

  const COLORS = [
    [0.078, 0.063, 0.035, 0.30], // carvão escuro
    [0.141, 0.114, 0.063, 0.24], // carvão claro
    [0.788, 0.635, 0.153, 0.40], // dourado (mais presente, pra não ofuscar o texto)
    [0.937, 0.898, 0.729, 0.06]  // champanhe (bem reduzida, era o que mais "estourava" branco)
  ];
  function pickColor() {
    const r = Math.random();
    let acc = 0;
    for (const c of COLORS) { acc += c[3]; if (r <= acc) return c; }
    return COLORS[0];
  }

  // textura de ponto suave (glow), reaproveitada por todos os sistemas
  const spriteCanvas = document.createElement("canvas");
  spriteCanvas.width = spriteCanvas.height = 64;
  const sctx = spriteCanvas.getContext("2d");
  const grad = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.4, "rgba(255,255,255,.7)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 64, 64);
  const spriteTex = new THREE.CanvasTexture(spriteCanvas);

  // ---- cabeça/cérebro: esfera modulada com afunilamento embaixo (queixo),
  //      leve textura tipo giros/sulcos e uma fenda central em cima. ----
  const positions = new Float32Array(COUNT * 3);
  const basePos = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);
  const phase = new Float32Array(COUNT);
  const speed = new Float32Array(COUNT);
  const amp = new Float32Array(COUNT);

  const HEAD_RX = 1.28, HEAD_RY = 1.42, HEAD_RZ = 1.3;
  for (let i = 0; i < COUNT; i++) {
    const u = Math.random();
    const phi = Math.acos(1 - 2 * u);       // 0 = topo, PI = base
    const theta = Math.random() * Math.PI * 2;

    const nx = Math.sin(phi) * Math.cos(theta);
    const ny = Math.cos(phi);
    const nz = Math.sin(phi) * Math.sin(theta);

    const wrinkle = 0.055 * Math.sin(theta * 5 + phi * 3)
                  + 0.04 * Math.sin(theta * 8 - phi * 4)
                  + 0.035 * Math.sin(phi * 7 + theta * 2);
    const jaw = ny < 0 ? 1 + ny * 0.42 : 1;
    const groove = (ny > 0.25 && Math.abs(nx) < 0.16)
      ? -0.11 * (1 - Math.abs(nx) / 0.16) * Math.min(1, (ny - 0.25) / 0.5)
      : 0;
    const jitter = (Math.random() - 0.5) * 0.05;
    const R = (1 + wrinkle + jitter) * jaw;

    const idx = i * 3;
    positions[idx] = basePos[idx] = nx * HEAD_RX * R;
    positions[idx + 1] = basePos[idx + 1] = ny * HEAD_RY * R + groove;
    positions[idx + 2] = basePos[idx + 2] = nz * HEAD_RZ * R;

    const c = pickColor();
    colors[idx] = c[0]; colors[idx + 1] = c[1]; colors[idx + 2] = c[2];

    phase[i] = Math.random() * Math.PI * 2;
    speed[i] = 0.25 + Math.random() * 0.5;
    amp[i] = 0.05 + Math.random() * 0.09;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: isMobile ? 0.075 : 0.065,
    map: spriteTex,
    transparent: true,
    opacity: 1,
    depthWrite: false,
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });

  const points = new THREE.Points(geometry, material);
  scene.add(points);

  // ---- pilastras: colunas verticais de partículas espalhadas ao redor,
  //      pra preencher a tela como nas referências. ----
  const PILLAR_N = isMobile ? 4 : 6;
  const PILLAR_PER = isMobile ? 220 : 380;
  const PILLAR_COUNT = PILLAR_N * PILLAR_PER;
  const pillarPositions = new Float32Array(PILLAR_COUNT * 3);
  const pillarBase = new Float32Array(PILLAR_COUNT * 3);
  const pillarColors = new Float32Array(PILLAR_COUNT * 3);
  const pillarPhase = new Float32Array(PILLAR_COUNT);
  const pillarSpeed = new Float32Array(PILLAR_COUNT);
  const pillarAmp = new Float32Array(PILLAR_COUNT);

  let pi = 0;
  for (let p = 0; p < PILLAR_N; p++) {
    const angle = (p / PILLAR_N) * Math.PI * 2 + Math.random() * 0.6;
    const dist = 3.2 + Math.random() * 3.6;
    const cx = Math.cos(angle) * dist;
    const cz = Math.sin(angle) * dist - 1.2;
    const height = 7.5 + Math.random() * 4.5;
    const rad = 0.1 + Math.random() * 0.18;
    for (let k = 0; k < PILLAR_PER; k++) {
      const y = (Math.random() * 2 - 1) * (height / 2);
      const th = Math.random() * Math.PI * 2;
      const rr = rad * (0.4 + Math.random() * 0.6);
      const x = cx + Math.cos(th) * rr;
      const z = cz + Math.sin(th) * rr;

      const idx = pi * 3;
      pillarPositions[idx] = pillarBase[idx] = x;
      pillarPositions[idx + 1] = pillarBase[idx + 1] = y;
      pillarPositions[idx + 2] = pillarBase[idx + 2] = z;

      const c = pickColor();
      pillarColors[idx] = c[0]; pillarColors[idx + 1] = c[1]; pillarColors[idx + 2] = c[2];

      pillarPhase[pi] = Math.random() * Math.PI * 2;
      pillarSpeed[pi] = 0.08 + Math.random() * 0.15;
      pillarAmp[pi] = 0.03 + Math.random() * 0.05;
      pi++;
    }
  }
  const pillarGeometry = new THREE.BufferGeometry();
  pillarGeometry.setAttribute("position", new THREE.BufferAttribute(pillarPositions, 3));
  pillarGeometry.setAttribute("color", new THREE.BufferAttribute(pillarColors, 3));
  const pillarMaterial = new THREE.PointsMaterial({
    size: isMobile ? 0.055 : 0.05,
    map: spriteTex,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });
  const pillarPoints = new THREE.Points(pillarGeometry, pillarMaterial);
  scene.add(pillarPoints);

  // ---- poeira ambiente espalhada pela tela toda, pra não sobrar vazio ----
  const ambPositions = new Float32Array(AMBIENT_COUNT * 3);
  const ambBase = new Float32Array(AMBIENT_COUNT * 3);
  const ambColors = new Float32Array(AMBIENT_COUNT * 3);
  const ambPhase = new Float32Array(AMBIENT_COUNT);
  const ambSpeed = new Float32Array(AMBIENT_COUNT);
  const ambAmp = new Float32Array(AMBIENT_COUNT);
  for (let i = 0; i < AMBIENT_COUNT; i++) {
    const idx = i * 3;
    ambPositions[idx] = ambBase[idx] = (Math.random() - 0.5) * 13.5;
    ambPositions[idx + 1] = ambBase[idx + 1] = (Math.random() - 0.5) * 8.2;
    ambPositions[idx + 2] = ambBase[idx + 2] = (Math.random() - 0.5) * 5 - 1;
    const c = pickColor();
    ambColors[idx] = c[0]; ambColors[idx + 1] = c[1]; ambColors[idx + 2] = c[2];
    ambPhase[i] = Math.random() * Math.PI * 2;
    ambSpeed[i] = 0.12 + Math.random() * 0.22;
    ambAmp[i] = 0.06 + Math.random() * 0.1;
  }
  const ambGeometry = new THREE.BufferGeometry();
  ambGeometry.setAttribute("position", new THREE.BufferAttribute(ambPositions, 3));
  ambGeometry.setAttribute("color", new THREE.BufferAttribute(ambColors, 3));
  const ambMaterial = new THREE.PointsMaterial({
    size: isMobile ? 0.05 : 0.045,
    map: spriteTex,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });
  const ambientPoints = new THREE.Points(ambGeometry, ambMaterial);
  scene.add(ambientPoints);

  function resize() {
    const r = hero.getBoundingClientRect();
    const w = r.width, h = r.height;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  const pointer = { x: 0, y: 0, tx: 0, ty: 0, dist: 1 };
  hero.addEventListener("mousemove", e => {
    const r = hero.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    pointer.tx = nx; pointer.ty = ny;
    pointer.dist = Math.min(1, Math.hypot(nx, ny));
  });
  hero.addEventListener("mouseleave", () => { pointer.tx = 0; pointer.ty = 0; pointer.dist = 1; });
  hero.addEventListener("touchmove", e => {
    if (!e.touches[0]) return;
    const r = hero.getBoundingClientRect();
    const t = e.touches[0];
    pointer.tx = ((t.clientX - r.left) / r.width) * 2 - 1;
    pointer.ty = ((t.clientY - r.top) / r.height) * 2 - 1;
    pointer.dist = Math.min(1, Math.hypot(pointer.tx, pointer.ty));
  }, { passive: true });

  // scroll também alimenta o movimento da câmera, bem sutilmente
  let scrollFactor = 0;
  function updateScroll() {
    const r = hero.getBoundingClientRect();
    const total = r.height || 1;
    scrollFactor = Math.min(1, Math.max(0, -r.top / total));
  }
  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  let running = true;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { running = e.isIntersecting; if (running) requestAnimationFrame(tick); });
  }, { threshold: 0.01 });
  io.observe(hero);

  let idleSpin = 0;
  let currentRadius = ORBIT_BASE_RADIUS;
  const clock = new THREE.Clock();

  function tick() {
    if (!running) return;
    const t = clock.getElapsedTime();
    const dt = clock.getDelta();

    idleSpin += dt * 0.05;
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;

    // ao rolar a página, tudo converge pro centro e desce, como se as
    // partículas fossem "sugadas" por um funil/tubo saindo por baixo da tela
    const funnel = Math.pow(scrollFactor, 1.4);
    const squeeze = 1 - funnel * 0.88;
    const drop = funnel * 6.2;

    const yaw = idleSpin + pointer.x * 0.85 + scrollFactor * 1.1;
    const pitch = Math.max(-1.15, Math.min(1.15, pointer.y * -0.85 + funnel * 0.35));

    const targetRadius = ORBIT_BASE_RADIUS - (1 - pointer.dist) * 1.5 - funnel * 2.4;
    currentRadius += (targetRadius - currentRadius) * 0.05;

    camera.position.x = Math.sin(yaw) * Math.cos(pitch) * currentRadius;
    camera.position.y = Math.sin(pitch) * currentRadius * 0.9 - funnel * 1.4;
    camera.position.z = Math.cos(yaw) * Math.cos(pitch) * currentRadius;
    camera.lookAt(0, -drop * 0.4, 0);

    material.opacity = 1 - funnel * 0.75;
    pillarMaterial.opacity = 0.8 * (1 - funnel * 0.7);
    ambMaterial.opacity = 0.55 * (1 - funnel * 0.7);

    const pos = geometry.attributes.position.array;
    for (let i = 0; i < COUNT; i++) {
      const idx = i * 3;
      const s = Math.sin(t * speed[i] + phase[i]) * amp[i];
      const c = Math.cos(t * speed[i] * 0.8 + phase[i]) * amp[i];
      pos[idx] = (basePos[idx] + s) * squeeze;
      pos[idx + 1] = (basePos[idx + 1] + c * 0.6) * squeeze - drop;
      pos[idx + 2] = (basePos[idx + 2] + s * 0.5) * squeeze;
    }
    geometry.attributes.position.needsUpdate = true;

    const pillarPos = pillarGeometry.attributes.position.array;
    for (let i = 0; i < PILLAR_COUNT; i++) {
      const idx = i * 3;
      const x = pillarBase[idx] + Math.sin(t * pillarSpeed[i] + pillarPhase[i]) * pillarAmp[i];
      const z = pillarBase[idx + 2] + Math.cos(t * pillarSpeed[i] * 0.8 + pillarPhase[i]) * pillarAmp[i];
      pillarPos[idx] = x * squeeze;
      pillarPos[idx + 1] = pillarBase[idx + 1] - drop;
      pillarPos[idx + 2] = z * squeeze;
    }
    pillarGeometry.attributes.position.needsUpdate = true;

    const ambPos = ambGeometry.attributes.position.array;
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      const idx = i * 3;
      const x = ambBase[idx] + Math.sin(t * ambSpeed[i] + ambPhase[i]) * ambAmp[i];
      const y = ambBase[idx + 1] + Math.cos(t * ambSpeed[i] * 0.7 + ambPhase[i]) * ambAmp[i];
      ambPos[idx] = x * squeeze;
      ambPos[idx + 1] = y * squeeze - drop;
      ambPos[idx + 2] = ambBase[idx + 2];
    }
    ambGeometry.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
