import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';

const canvas = document.getElementById('energy-field');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const mobileScreen = matchMedia('(max-width: 700px)');

function mountEnergyField() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  } catch {
    return;
  }
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(43, 1, 0.1, 90);
  camera.position.z = 20;
  const field = new THREE.Group();
  scene.add(field);

  const waveCount = 8;
  const pointsPerWave = 96;
  const colors = [0x9463ed, 0x41bfae, 0x7867eb];
  const waves = Array.from({ length: waveCount }, (_, index) => {
    const geometry = new THREE.BufferGeometry();
    const positions = new THREE.BufferAttribute(new Float32Array(pointsPerWave * 3), 3);
    positions.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('position', positions);
    const material = new THREE.LineBasicMaterial({
      color: colors[index % colors.length], transparent: true, opacity: index % 3 === 0 ? 0.49 : 0.28,
    });
    const line = new THREE.Line(geometry, material);
    line.frustumCulled = false;
    field.add(line);
    return positions;
  });

  const stars = new Float32Array(126 * 3);
  const starColors = new Float32Array(stars.length);
  for (let i = 0; i < stars.length; i += 3) {
    stars[i] = (Math.random() - .5) * 37;
    stars[i + 1] = (Math.random() - .5) * 19;
    stars[i + 2] = (Math.random() - .5) * 10;
    new THREE.Color(colors[(i / 3) % colors.length]).toArray(starColors, i);
  }
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute('position', new THREE.BufferAttribute(stars, 3));
  dustGeometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({
    size: .14, vertexColors: true, transparent: true, opacity: .60,
  }));
  field.add(dust);
  const pointer = new THREE.Vector2();
  let scrollOffset = 0;
  let width = 24;
  let frame = 0;
  let lastFrameTime = 0;
  let animationTime = 0;

  function resize() {
    const w = canvas.clientWidth;
    const h = Math.max(canvas.clientHeight, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileScreen.matches ? 1 : 1.5));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    width = Math.max(12, 9.5 * camera.aspect);
  }

  function draw(now) {
    frame = requestAnimationFrame(draw);
    const interval = 1000 / (mobileScreen.matches ? 30 : 60);
    const elapsed = lastFrameTime ? now - lastFrameTime : interval;
    if (elapsed < interval - 1) return;
    const blend = 1 - Math.pow(.96, Math.min(elapsed, 100) / (1000 / 60));
    lastFrameTime = now - elapsed % interval;
    animationTime += Math.min(elapsed, 100) * .001;
    const time = animationTime;
    waves.forEach((positions, row) => {
      for (let i = 0; i < pointsPerWave; i++) {
        const x = (2 * i / (pointsPerWave - 1) - 1) * width;
        const y = Math.sin(x * .43 + time * 1.05 + row * .24) * .98
          + Math.cos(x * .19 - time * .68 + row * .48) * .88 + (row - 3.5) * .55;
        positions.setXYZ(i, x, y + x * .13, -2 - row * .36);
      }
      positions.needsUpdate = true;
    });
    field.rotation.x += (pointer.y * .13 - field.rotation.x) * blend;
    field.rotation.y += (pointer.x * .18 - field.rotation.y) * blend;
    field.position.y += (scrollOffset - field.position.y) * blend;
    dust.position.x = Math.sin(time * .35) * 1.1;
    dust.rotation.z = Math.sin(time * .16) * .1;
    renderer.render(scene, camera);
  }

  function syncMotion() {
    cancelAnimationFrame(frame);
    canvas.hidden = reducedMotion.matches;
    lastFrameTime = 0;
    if (!document.hidden && !reducedMotion.matches &&
        document.documentElement.dataset.motionPaused !== 'true') frame = requestAnimationFrame(draw);
  }

  addEventListener('pointermove', ({ clientX, clientY, pointerType }) => {
    if (pointerType !== 'mouse') return;
    pointer.set(clientX / innerWidth * 2 - 1, clientY / innerHeight * 2 - 1);
  }, { passive: true });
  addEventListener('resize', resize, { passive: true });
  addEventListener('scroll', () => {
    const scrollable = document.documentElement.scrollHeight - innerHeight;
    scrollOffset = scrollable > 0 ? Math.min(scrollY / scrollable, 1) * 3.5 : 0;
  }, { passive: true });
  document.addEventListener('visibilitychange', syncMotion);
  document.addEventListener('portfolio:motionchange', syncMotion);
  reducedMotion.addEventListener('change', syncMotion);
  resize();
  syncMotion();
}

mountEnergyField();
