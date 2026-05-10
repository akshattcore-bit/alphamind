/* ═══════════════════════════════════════════════
   ALPHAMIND LABS — app.js
   Three.js + GSAP cinematic experience
   ═══════════════════════════════════════════════ */

gsap.registerPlugin(ScrollTrigger);

/* ─── UTILS ─────────────────────────────────── */
const qs  = s => document.querySelector(s);
const qsa = s => [...document.querySelectorAll(s)];
const lerp = (a,b,t) => a + (b-a)*t;
const rand = (min,max) => Math.random()*(max-min)+min;
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));

/* ─── CURSOR ─────────────────────────────────── */
const cursorDot  = qs('#cursorDot');
const cursorRing = qs('#cursorRing');
let mx=0, my=0, rx=0, ry=0;
document.addEventListener('mousemove', e => { mx=e.clientX; my=e.clientY; });
(function tickCursor(){
  rx = lerp(rx, mx, 0.15);
  ry = lerp(ry, my, 0.15);
  cursorDot.style.transform  = `translate(${mx-3}px,${my-3}px)`;
  cursorRing.style.transform = `translate(${rx-16}px,${ry-16}px)`;
  requestAnimationFrame(tickCursor);
})();
document.querySelectorAll('a,button,.faq-question,.benefit-card,.product-card,.testi-card').forEach(el => {
  el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
  el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
});

/* ─── LOADER ─────────────────────────────────── */
const loaderMessages = [
  'INITIALIZING NEURAL INTERFACE...',
  'LOADING COMPOUND DATABASE...',
  'CALIBRATING COGNITIVE MODELS...',
  'ESTABLISHING NEURAL LINK...',
  'SYSTEM READY.',
];
const loaderBar    = qs('#loaderBar');
const loaderStatus = qs('#loaderStatus');
const loaderPct    = qs('#loaderPct');
let progress = 0;
let msgIdx   = 0;
const loaderInterval = setInterval(() => {
  progress = Math.min(100, progress + rand(1, 4));
  loaderBar.style.width = progress + '%';
  loaderPct.textContent = Math.floor(progress) + '%';
  const step = Math.floor(progress / 25);
  if (step !== msgIdx && step < loaderMessages.length) {
    msgIdx = step;
    loaderStatus.textContent = loaderMessages[msgIdx];
  }
  if (progress >= 100) {
    clearInterval(loaderInterval);
    setTimeout(finishLoader, 500);
  }
}, 40);

function finishLoader() {
  gsap.to('#loader', {
    opacity: 0, duration: 1, ease: 'power2.inOut',
    onComplete: () => {
      qs('#loader').style.display = 'none';
      startHeroAnimations();
    }
  });
}

/* ─── NAV SCROLL ─────────────────────────────── */
window.addEventListener('scroll', () => {
  qs('#mainNav').classList.toggle('scrolled', window.scrollY > 50);
});

/* ─── MOBILE MENU ─────────────────────────────── */
const navBurger  = qs('#navBurger');
const mobileMenu = qs('#mobileMenu');
navBurger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});
mobileMenu.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => mobileMenu.classList.remove('open'));
});

/* ─── HUD TICKER ─────────────────────────────── */
setInterval(() => {
  const el = qs('#cogLoad');
  if (el) el.textContent = (93 + rand(0,4)).toFixed(1);
}, 2000);

/* ══════════ THREE.JS HERO CANVAS ════════════════ */
function initHeroCanvas() {
  const canvas = qs('#heroCanvas');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.4;

  const scene  = new THREE.Scene();
  scene.fog    = new THREE.FogExp2(0x000508, 0.03);
  const camera = new THREE.PerspectiveCamera(60, canvas.offsetWidth/canvas.offsetHeight, 0.1, 200);
  camera.position.set(0, 0, 8);

  /* Lights */
  const ambLight   = new THREE.AmbientLight(0x0a1628, 1.5);
  const pointCyan  = new THREE.PointLight(0x00d4ff, 3, 25);
  const pointPurp  = new THREE.PointLight(0x7b2fff, 2, 20);
  const pointGold  = new THREE.PointLight(0xf0c060, 1, 15);
  pointCyan.position.set(4, 3, 5);
  pointPurp.position.set(-4, -2, 4);
  pointGold.position.set(0, -4, 3);
  scene.add(ambLight, pointCyan, pointPurp, pointGold);

  /* CAPSULE — main product hero */
  const capsuleGroup = new THREE.Group();
  scene.add(capsuleGroup);

  // Capsule body
  const bodyGeo = new THREE.CylinderGeometry(0.7, 0.7, 2.5, 64, 1);
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x001428,
    metalness: 0.9,
    roughness: 0.05,
    transmission: 0.3,
    thickness: 1.5,
    envMapIntensity: 1.5,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);

  // Top cap
  const capGeo = new THREE.SphereGeometry(0.7, 64, 32, 0, Math.PI*2, 0, Math.PI/2);
  const capMat = new THREE.MeshPhysicalMaterial({
    color: 0x003344,
    metalness: 0.95, roughness: 0.02,
    clearcoat: 1, clearcoatRoughness: 0,
    envMapIntensity: 2,
    emissive: new THREE.Color(0x001a2a),
  });
  const topCap = new THREE.Mesh(capGeo, capMat);
  topCap.position.y = 1.25;

  // Bottom cap
  const btmCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.7, 64, 32, 0, Math.PI*2, Math.PI/2, Math.PI/2),
    capMat
  );
  btmCap.position.y = -1.25;

  // Glowing ring
  const ringGeo = new THREE.TorusGeometry(0.85, 0.02, 16, 120);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x00d4ff });
  const ring1 = new THREE.Mesh(ringGeo, ringMat);
  ring1.position.y = 0;
  ring1.rotation.x = Math.PI/2;

  const ring2 = ring1.clone();
  ring2.scale.setScalar(0.7);
  ring2.position.y = 0.8;
  const ring3 = ring1.clone();
  ring3.scale.setScalar(0.7);
  ring3.position.y = -0.8;

  capsuleGroup.add(body, topCap, btmCap, ring1, ring2, ring3);
  capsuleGroup.position.x = 3.5;
  capsuleGroup.rotation.z = -0.3;

  /* Orbit ring */
  const orbitGeo = new THREE.TorusGeometry(2.8, 0.015, 8, 200);
  const orbitMat = new THREE.MeshBasicMaterial({ color: 0x00d4ff, opacity: 0.25, transparent:true });
  const orbit1 = new THREE.Mesh(orbitGeo, orbitMat);
  orbit1.rotation.x = Math.PI/3;
  orbit1.rotation.z = Math.PI/6;
  capsuleGroup.add(orbit1);
  const orbit2 = orbit1.clone();
  orbit2.rotation.x = -Math.PI/4;
  orbit2.rotation.y = Math.PI/3;
  capsuleGroup.add(orbit2);

  /* Particles */
  const particleCount = 2000;
  const positions = new Float32Array(particleCount * 3);
  const colors    = new Float32Array(particleCount * 3);
  const sizes     = new Float32Array(particleCount);
  for (let i=0; i<particleCount; i++) {
    const r   = rand(8, 50);
    const phi = rand(0, Math.PI*2);
    const th  = rand(0, Math.PI);
    positions[i*3]   = r * Math.sin(th) * Math.cos(phi);
    positions[i*3+1] = r * Math.sin(th) * Math.sin(phi);
    positions[i*3+2] = r * Math.cos(th);
    const c = Math.random() < 0.5
      ? new THREE.Color(0x00d4ff)
      : new THREE.Color(0x7b2fff);
    colors[i*3]   = c.r;
    colors[i*3+1] = c.g;
    colors[i*3+2] = c.b;
    sizes[i] = rand(0.5, 2.5);
  }
  const partGeo = new THREE.BufferGeometry();
  partGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  partGeo.setAttribute('color',    new THREE.BufferAttribute(colors,    3));
  partGeo.setAttribute('size',     new THREE.BufferAttribute(sizes,     1));
  const partMat = new THREE.PointsMaterial({
    size: 0.04, vertexColors: true, transparent:true,
    opacity: 0.7, sizeAttenuation: true,
  });
  scene.add(new THREE.Points(partGeo, partMat));

  /* Neural streams */
  for (let s=0; s<12; s++) {
    const points = [];
    const start  = new THREE.Vector3(rand(-10,10), rand(-8,8), rand(-5,5));
    for (let p=0; p<20; p++) {
      start.x += rand(-1,1);
      start.y += rand(-0.5,0.5);
      start.z += rand(-0.3,0.3);
      points.push(start.clone());
    }
    const curve  = new THREE.CatmullRomCurve3(points);
    const geo    = new THREE.TubeGeometry(curve, 40, 0.008, 4, false);
    const mat    = new THREE.MeshBasicMaterial({
      color: Math.random() < 0.6 ? 0x00d4ff : 0x7b2fff,
      transparent:true, opacity: rand(0.1,0.4),
    });
    scene.add(new THREE.Mesh(geo, mat));
  }

  /* Mouse parallax */
  let targetX=0, targetY=0;
  document.addEventListener('mousemove', e => {
    targetX = (e.clientX/window.innerWidth  - 0.5) * 2;
    targetY = (e.clientY/window.innerHeight - 0.5) * 2;
  });

  let t = 0;
  function animateHero() {
    if (!canvas.isConnected) return;
    requestAnimationFrame(animateHero);
    t += 0.005;

    capsuleGroup.rotation.y  = t * 0.4;
    capsuleGroup.position.y  = Math.sin(t * 0.7) * 0.3;
    ring1.rotation.z = t * 1.2;
    ring2.rotation.z = -t * 0.9;
    ring3.rotation.z = t * 1.5;

    camera.position.x = lerp(camera.position.x, targetX * 0.8, 0.04);
    camera.position.y = lerp(camera.position.y, -targetY * 0.5, 0.04);
    camera.lookAt(scene.position);

    pointCyan.position.x = Math.sin(t*0.8) * 5;
    pointCyan.position.y = Math.cos(t*0.6) * 3;
    pointPurp.position.x = Math.cos(t*0.5) * 4;

    renderer.render(scene, camera);
  }
  animateHero();

  window.addEventListener('resize', () => {
    camera.aspect = canvas.offsetWidth/canvas.offsetHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);
  });
}

/* ══════════ PRODUCT 3D CANVASES ════════════════ */
function initProductCanvas(canvas, colorHex, glowHex) {
  if (!canvas) return;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.5;

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, canvas.offsetWidth/canvas.offsetHeight, 0.1, 100);
  camera.position.set(0, 0, 5);

  const ambient = new THREE.AmbientLight(0x0a1628, 2);
  const key     = new THREE.PointLight(colorHex, 4, 15);
  const fill    = new THREE.PointLight(glowHex,  2, 12);
  key.position.set(3,3,3); fill.position.set(-2,-1,2);
  scene.add(ambient, key, fill);

  const group = new THREE.Group();
  scene.add(group);

  /* Bottle-style capsule */
  const matProps = {
    color: new THREE.Color(colorHex).multiplyScalar(0.15),
    metalness: 0.9, roughness: 0.05,
    transmission: 0.4, thickness: 1,
    clearcoat: 1, clearcoatRoughness: 0,
    emissive: new THREE.Color(colorHex).multiplyScalar(0.05),
  };
  const bodyM = new THREE.MeshPhysicalMaterial(matProps);
  const body  = new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.55,1.8,64), bodyM);

  const capM = new THREE.MeshPhysicalMaterial({
    ...matProps, metalness:0.97, roughness:0,
    color: new THREE.Color(colorHex).multiplyScalar(0.3),
  });
  const topC = new THREE.Mesh(new THREE.SphereGeometry(0.55,64,32,0,Math.PI*2,0,Math.PI/2), capM);
  topC.position.y = 0.9;
  const btmC = new THREE.Mesh(new THREE.SphereGeometry(0.55,64,32,0,Math.PI*2,Math.PI/2,Math.PI/2), capM);
  btmC.position.y = -0.9;

  const ringM = new THREE.MeshBasicMaterial({ color: colorHex, transparent:true, opacity:0.8 });
  const rGeo  = new THREE.TorusGeometry(0.68, 0.012, 12, 100);
  const r1 = new THREE.Mesh(rGeo, ringM); r1.rotation.x = Math.PI/2;
  const r2 = r1.clone(); r2.scale.setScalar(0.7); r2.position.y = 0.5;
  const r3 = r1.clone(); r3.scale.setScalar(0.7); r3.position.y = -0.5;

  group.add(body, topC, btmC, r1, r2, r3);

  /* Particles around bottle */
  const pCount = 300;
  const pPos = new Float32Array(pCount*3);
  for (let i=0;i<pCount;i++) {
    const angle = rand(0,Math.PI*2);
    const rad   = rand(0.9,2.5);
    pPos[i*3]   = Math.cos(angle)*rad;
    pPos[i*3+1] = rand(-1.5,1.5);
    pPos[i*3+2] = Math.sin(angle)*rad;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos,3));
  const pMat = new THREE.PointsMaterial({ size:0.03, color:colorHex, transparent:true, opacity:0.6 });
  group.add(new THREE.Points(pGeo, pMat));

  let t = 0;
  function tick() {
    if (!canvas.isConnected) return;
    requestAnimationFrame(tick);
    t += 0.008;
    group.rotation.y = t * 0.5;
    group.position.y = Math.sin(t*0.8)*0.15;
    r1.rotation.z = t; r2.rotation.z = -t*1.3; r3.rotation.z = t*0.7;
    key.position.x = Math.sin(t)*4;
    renderer.render(scene, camera);
  }
  tick();
}

/* ══════════ SCIENCE CANVAS (brain nodes) ════════ */
function initScienceCanvas() {
  const canvas = qs('#scienceCanvas');
  if (!canvas) return;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, canvas.offsetWidth/canvas.offsetHeight,0.1,100);
  camera.position.z = 8;

  const nodes = [];
  const edges = [];
  const nodeCount = 60;
  const nodeGeo = new THREE.SphereGeometry(0.07, 8, 8);

  for (let i=0; i<nodeCount; i++) {
    const col = Math.random() < 0.6 ? 0x00d4ff : 0x7b2fff;
    const mat = new THREE.MeshBasicMaterial({ color: col });
    const m   = new THREE.Mesh(nodeGeo, mat);
    m.position.set(rand(-4,4), rand(-4,4), rand(-2,2));
    scene.add(m);
    nodes.push(m);
  }
  // Draw edges between nearby nodes
  nodes.forEach((n,i) => {
    nodes.slice(i+1).forEach(m => {
      if (n.position.distanceTo(m.position) < 2.5) {
        const pts  = [n.position, m.position];
        const geo  = new THREE.BufferGeometry().setFromPoints(pts);
        const mat  = new THREE.LineBasicMaterial({ color:0x00d4ff, transparent:true, opacity:0.15 });
        scene.add(new THREE.Line(geo, mat));
        edges.push({ geo, n, m });
      }
    });
  });

  let t = 0;
  function tick() {
    if (!canvas.isConnected) return;
    requestAnimationFrame(tick);
    t += 0.005;
    nodes.forEach((n,i) => {
      n.position.x += Math.sin(t + i*0.5) * 0.003;
      n.position.y += Math.cos(t + i*0.3) * 0.003;
    });
    edges.forEach(e => {
      const pts = new Float32Array([
        e.n.position.x, e.n.position.y, e.n.position.z,
        e.m.position.x, e.m.position.y, e.m.position.z,
      ]);
      e.geo.setAttribute('position', new THREE.BufferAttribute(pts,3));
    });
    renderer.render(scene, camera);
  }
  tick();
}

/* ══════════ BACKGROUND CANVASES (particles) ════ */
function initBgCanvas(id, color1, color2, density=600) {
  const canvas = qs(id);
  if (!canvas) return;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias:false, alpha:true });
  renderer.setPixelRatio(1);
  renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, canvas.offsetWidth/canvas.offsetHeight,0.1,200);
  camera.position.z = 10;

  const positions = new Float32Array(density*3);
  const colors_   = new Float32Array(density*3);
  for (let i=0;i<density;i++){
    positions[i*3]   = rand(-20,20);
    positions[i*3+1] = rand(-15,15);
    positions[i*3+2] = rand(-10,0);
    const c = Math.random()<0.5 ? new THREE.Color(color1) : new THREE.Color(color2);
    colors_[i*3]=c.r; colors_[i*3+1]=c.g; colors_[i*3+2]=c.b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions,3));
  geo.setAttribute('color',    new THREE.BufferAttribute(colors_,3));
  const mat = new THREE.PointsMaterial({ size:0.08, vertexColors:true, transparent:true, opacity:0.5 });
  scene.add(new THREE.Points(geo, mat));

  let t=0;
  function tick(){
    if(!canvas.isConnected) return;
    requestAnimationFrame(tick);
    t+=0.003;
    geo.attributes.position.array.forEach((_,i,arr)=>{ if(i%3===1) arr[i] += Math.sin(t+i)*0.001; });
    geo.attributes.position.needsUpdate = true;
    renderer.render(scene,camera);
  }
  tick();
}

/* ══════════ HERO ANIMATIONS (post-loader) ══════ */
function startHeroAnimations() {
  initHeroCanvas();

  // stagger hero text lines
  const lines = qsa('.hero-line');
  gsap.to(lines, {
    opacity: 1, y: 0, duration: 1.2,
    ease: 'power4.out',
    stagger: 0.15, delay: 0.2,
  });
  gsap.to('.hero-sub',     { opacity:1, y:0, duration:1, ease:'power3.out', delay:0.9 });
  gsap.to('.hero-actions', { opacity:1, y:0, duration:1, ease:'power3.out', delay:1.1 });
  gsap.to('.hero-stats',   { opacity:1, y:0, duration:1, ease:'power3.out', delay:1.3 });

  // init other canvases
  setTimeout(() => {
    initProductCanvas(qs('#prodCanvas0'), 0x00d4ff, 0x7b2fff);
    initProductCanvas(qs('#prodCanvas1'), 0x7b2fff, 0x00d4ff);
    initProductCanvas(qs('#prodCanvas2'), 0xf0c060, 0x00d4ff);
    initScienceCanvas();
    initBgCanvas('#formulasCanvas',    0x00d4ff, 0x7b2fff, 400);
    initBgCanvas('#testimonialsCanvas',0x7b2fff, 0x00d4ff, 300);
    initBgCanvas('#missionCanvas',     0x00d4ff, 0x7b2fff, 250);
    initBgCanvas('#footerCanvas',      0x00d4ff, 0x7b2fff, 200);
    setupScrollAnimations();
  }, 300);
}

/* ══════════ SCROLL ANIMATIONS ═══════════════════ */
function setupScrollAnimations() {

  /* Section headers */
  qsa('.section-tag, .section-title, .section-sub').forEach(el => {
    gsap.from(el, {
      scrollTrigger: { trigger: el, start:'top 88%', toggleActions:'play none none none' },
      opacity:0, y:40, duration:0.9, ease:'power3.out',
    });
  });

  /* Benefit cards */
  qsa('.benefit-card').forEach((card, i) => {
    gsap.from(card, {
      scrollTrigger: { trigger:card, start:'top 85%', toggleActions:'play none none none' },
      opacity:0, y:60, duration:0.8, ease:'power3.out', delay: i*0.07,
    });
    // animate metric bars
    const bar = card.querySelector('.metric-bar');
    if (bar) {
      ScrollTrigger.create({
        trigger: card,
        start: 'top 80%',
        onEnter: () => { bar.style.width = bar.dataset.w + '%'; }
      });
    }
  });

  /* Product cards */
  qsa('.product-card').forEach((card,i) => {
    gsap.from(card, {
      scrollTrigger: { trigger:card, start:'top 85%', toggleActions:'play none none none' },
      opacity:0, y:80, duration:1, ease:'power4.out', delay:i*0.12,
    });
  });

  /* Research stats counters */
  qsa('.research-stat[data-animate]').forEach(stat => {
    ScrollTrigger.create({
      trigger: stat, start:'top 80%',
      onEnter: () => {
        const numEl = stat.querySelector('.rs-num');
        const bar   = stat.querySelector('.rs-bar');
        const target = parseInt(numEl.dataset.count);
        gsap.to(numEl, {
          textContent: target,
          duration: 2, ease:'power2.out',
          snap: { textContent: 1 },
          onUpdate() { numEl.textContent = Math.ceil(parseFloat(numEl.textContent)).toLocaleString(); }
        });
        if (bar) setTimeout(() => bar.style.width = bar.dataset.w+'%', 200);
      }
    });
  });

  /* Testimonial cards */
  qsa('.testi-card').forEach((card,i) => {
    gsap.from(card, {
      scrollTrigger: { trigger:card, start:'top 85%', toggleActions:'play none none none' },
      opacity:0, y:50, scale:0.95, duration:0.9, ease:'power3.out', delay:i*0.1,
    });
  });

  /* Mission */
  gsap.from('.mission-manifesto .manifesto-line', {
    scrollTrigger: { trigger:'.mission-manifesto', start:'top 80%' },
    opacity:0, x:-60, duration:0.9, ease:'power4.out', stagger:0.15,
  });
  gsap.from('.value-item', {
    scrollTrigger: { trigger:'.mission-values', start:'top 85%' },
    opacity:0, x:40, duration:0.7, ease:'power3.out', stagger:0.1,
  });

  /* FAQ */
  qsa('.faq-item').forEach((item,i) => {
    gsap.from(item, {
      scrollTrigger: { trigger:item, start:'top 88%' },
      opacity:0, y:30, duration:0.6, ease:'power3.out', delay:i*0.06,
    });
  });

  /* Founder chips */
  gsap.from('.founder-chip', {
    scrollTrigger: { trigger:'.founder-chips', start:'top 85%' },
    opacity:0, x:-40, duration:0.8, ease:'power3.out', stagger:0.15,
  });

  /* Footer */
  gsap.from('.footer-top > *', {
    scrollTrigger: { trigger:'#footer', start:'top 85%' },
    opacity:0, y:30, duration:0.8, ease:'power3.out', stagger:0.12,
  });

  /* Science vis */
  gsap.from('.science-vis', {
    scrollTrigger: { trigger:'#science', start:'top 70%' },
    opacity:0, scale:0.9, duration:1.2, ease:'power4.out',
  });

  /* Product 3D canvases resize handler */
  window.addEventListener('resize', () => {
    qsa('.product-canvas, #scienceCanvas, #heroCanvas').forEach(c => {
      c.width  = c.offsetWidth;
      c.height = c.offsetHeight;
    });
  });
}

/* ══════════ FAQ ACCORDION ═══════════════════════ */
qsa('[data-faq]').forEach(item => {
  const q = item.querySelector('.faq-question');
  if (q) q.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    qsa('.faq-item.open').forEach(el => el.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
  });
});

// Make all faq-items trigger on faq-question click
qsa('.faq-question').forEach(q => {
  const item = q.closest('.faq-item');
  if (item) {
    q.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      qsa('.faq-item').forEach(el => el.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  }
});

/* ══════════ CARD 3D TILT ════════════════════════ */
function applyTilt(selector, strength=12) {
  qsa(selector).forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx   = rect.left + rect.width/2;
      const cy   = rect.top  + rect.height/2;
      const rx   = (e.clientY - cy) / (rect.height/2) * strength;
      const ry   = (cx - e.clientX) / (rect.width/2)  * strength;
      card.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-8px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}
applyTilt('.benefit-card', 8);
applyTilt('.testi-card', 6);
applyTilt('.product-card', 5);

/* ══════════ RESIZE ═══════════════════════════════ */
window.addEventListener('resize', () => {
  ScrollTrigger.refresh();
});

/* ══════════ SMOOTH SCROLL ═══════════════════════ */
qsa('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior:'smooth', block:'start' });
    }
  });
});

/* ══════════ BRAIN CARD CANVAS ═══════════════════ */
function initBrainCardCanvas() {
  const canvas = qs('[data-canvas="brain"]');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width  = canvas.offsetWidth  || 300;
  canvas.height = canvas.offsetHeight || 300;

  const nodes = Array.from({length:40},()=>({
    x: rand(0,canvas.width),
    y: rand(0,canvas.height),
    vx: rand(-0.3,0.3),
    vy: rand(-0.3,0.3),
    r: rand(2,4),
  }));

  function drawBrain() {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    // edges
    nodes.forEach((n,i) => {
      nodes.slice(i+1).forEach(m => {
        const d = Math.hypot(n.x-m.x,n.y-m.y);
        if (d < 80) {
          ctx.beginPath();
          ctx.moveTo(n.x,n.y); ctx.lineTo(m.x,m.y);
          ctx.strokeStyle = `rgba(0,212,255,${0.15*(1-d/80)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      });
    });
    // nodes
    nodes.forEach(n => {
      ctx.beginPath();
      ctx.arc(n.x,n.y,n.r,0,Math.PI*2);
      ctx.fillStyle = Math.random()>0.5 ? 'rgba(0,212,255,0.8)':'rgba(123,47,255,0.8)';
      ctx.fill();
      n.x += n.vx; n.y += n.vy;
      if(n.x<0||n.x>canvas.width)  n.vx*=-1;
      if(n.y<0||n.y>canvas.height) n.vy*=-1;
    });
    requestAnimationFrame(drawBrain);
  }
  drawBrain();
}

// Init brain canvas after slight delay to ensure DOM is ready
setTimeout(initBrainCardCanvas, 1200);

/* ══════════ GLOW FOLLOW MOUSE (cards) ══════════ */
qsa('.benefit-card, .testi-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top)  / rect.height) * 100;
    card.style.setProperty('--mx', x+'%');
    card.style.setProperty('--my', y+'%');
    const glow = card.querySelector('.card-glow');
    if (glow) {
      glow.style.background = `radial-gradient(circle at ${x}% ${y}%, rgba(0,212,255,0.12), transparent 60%)`;
    }
  });
});