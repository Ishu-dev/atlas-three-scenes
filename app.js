import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { RoomEnvironment } from './vendor/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('sceneCanvas');
const sceneNum = document.getElementById('sceneNum');
const sceneTitle = document.getElementById('sceneTitle');
const sceneCaption = document.getElementById('sceneCaption');
const agentCard = document.getElementById('agentCard');
const agentDot = document.getElementById('agentDot');
const agentName = document.getElementById('agentName');
const agentStatus = document.getElementById('agentStatus');
const agentTask = document.getElementById('agentTask');
const diveRail = document.getElementById('diveRail');
const diveSlider = document.getElementById('diveSlider');
const diveReadout = document.getElementById('diveReadout');
const btnAutoCam = document.getElementById('btnAutoCam');
const btnPause = document.getElementById('btnPause');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

// Studio PMREM environment for photorealistic watch metals
const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.05, 180);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.055;

let activeMode = 'galaxy'; // 'galaxy' | 'watch' | 'wave'
let autoCam = true;
let paused = false;
let clockTime = 0;

/* ============================================================================
   SCENE 01: AGENT GALAXY (12,000-star logarithmic spiral + 22 clickable nodes)
   ============================================================================ */
const galaxyScene = new THREE.Scene();
galaxyScene.background = new THREE.Color(0x04050a);

const STAR_COUNT = 12000;
const starPos = new Float32Array(STAR_COUNT * 3);
const starCol = new Float32Array(STAR_COUNT * 3);
const cCore = new THREE.Color(0xfff4d6);
const cMid = new THREE.Color(0x7c8cf8);
const cEdge = new THREE.Color(0xd96b98);

for (let i = 0; i < STAR_COUNT; i++) {
  const r = Math.pow(Math.random(), 1.35) * 18;
  const arm = (i % 4) * ((Math.PI * 2) / 4);
  const spin = r * 0.42;
  const scatter = (Math.random() - 0.5) * (0.45 + r * 0.16);
  const angle = arm + spin + scatter * 0.35;
  starPos[i * 3] = Math.cos(angle) * r + scatter * 0.6;
  starPos[i * 3 + 1] = (Math.random() - 0.5) * (1.25 / (1 + r * 0.25));
  starPos[i * 3 + 2] = Math.sin(angle) * r + scatter * 0.6;

  const t = r / 18;
  const col = t < 0.35 ? cCore.clone().lerp(cMid, t / 0.35) : cMid.clone().lerp(cEdge, (t - 0.35) / 0.65);
  starCol[i * 3] = col.r;
  starCol[i * 3 + 1] = col.g;
  starCol[i * 3 + 2] = col.b;
}

const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
const starMat = new THREE.PointsMaterial({
  size: 0.085,
  vertexColors: true,
  transparent: true,
  opacity: 0.9,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const galaxyGroup = new THREE.Group();
galaxyGroup.add(new THREE.Points(starGeo, starMat));

// Luminous galactic core
const coreMesh = new THREE.Mesh(
  new THREE.SphereGeometry(0.65, 24, 24),
  new THREE.MeshBasicMaterial({ color: 0xfff6e0 })
);
galaxyGroup.add(coreMesh);

// 22 agent nodes from Slide 2 of DhX_A3hJSUu
const AGENTS = [
  { name: 'CEO', status: 'Active', color: 0xf5b84b, task: 'Reviewing weekly build priorities across all active tracks.' },
  { name: 'Chief of Staff', status: 'Active', color: 0x60a5fa, task: 'Coordinating handoffs between research, writing, and QA.' },
  { name: 'Research', status: 'Running', color: 0x34d399, task: 'Comparing open-source repositories and benchmark papers.' },
  { name: 'Scout', status: 'Running', color: 0x38bdf8, task: 'Scanning new GitHub releases for lightweight local tools.' },
  { name: 'Writer', status: 'Idle', color: 0xf472b6, task: 'Drafting clear READMEs and plain-English release notes.' },
  { name: 'SEO', status: 'Active', color: 0xa78bfa, task: 'Auditing page titles, metadata, and structured schema.' },
  { name: 'Radar', status: 'Running', color: 0xfb923c, task: 'Tracking saved posts and creator releases.' },
  { name: 'Doctor', status: 'Active', color: 0x4ade80, task: 'Checking builds for console errors and broken asset links.' },
  { name: 'X-Ray', status: 'Idle', color: 0x22d3ee, task: 'Inspecting shaders, memory footprints, and frame pacing.' },
  { name: 'Director', status: 'Active', color: 0xfacc15, task: 'Pacing camera moves and transitions across 3D scenes.' },
  { name: 'Carousel', status: 'Idle', color: 0xe879f9, task: 'Structuring visual stories into tight slide sequences.' },
  { name: 'Video', status: 'Running', color: 0xf87171, task: 'Timing captions and audio sync for demo reels.' },
  { name: 'Magnet', status: 'Active', color: 0x60a5fa, task: 'Collecting strong hooks and opening frames.' },
  { name: 'Linker', status: 'Idle', color: 0x94a3b8, task: 'Keeping local folders and GitHub repos synced.' },
  { name: 'Outreach', status: 'Idle', color: 0xfbbf24, task: 'Drafting concise follow-ups with zero filler.' },
  { name: 'Proposal Bot', status: 'Idle', color: 0x34d399, task: 'Formatting one-page briefs for demos and pilots.' },
  { name: 'Competitor Watch', status: 'Running', color: 0xfb7185, task: 'Logging new launches in design and agent tooling.' },
  { name: 'Call Prep', status: 'Idle', color: 0x818cf8, task: 'Summarizing background notes before meetings.' },
  { name: 'Deal Desk', status: 'Idle', color: 0x2dd4bf, task: 'Checking scope and pricing tables for clean quotes.' },
  { name: 'Content', status: 'Active', color: 0xf59e0b, task: 'Refining copy to stay plain and human.' },
  { name: 'HQ', status: 'Active', color: 0xffffff, task: 'Central coordination index for all local tools.' },
  { name: 'Todo', status: 'Active', color: 0x38bdf8, task: 'Tracking open saves and verified completions.' },
];

const agentMeshes = [];
AGENTS.forEach((ag, i) => {
  const r = 2.6 + (i / AGENTS.length) * 11.8;
  const arm = (i % 4) * (Math.PI / 2);
  const angle = arm + r * 0.42;
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 18, 18),
    new THREE.MeshBasicMaterial({ color: ag.color })
  );
  mesh.position.set(Math.cos(angle) * r, ((i % 3) - 1) * 0.28, Math.sin(angle) * r);
  mesh.userData = { agent: ag };
  // Halo ring
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.4, 24),
    new THREE.MeshBasicMaterial({ color: ag.color, side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
  );
  ring.rotation.x = Math.PI / 2;
  mesh.add(ring);
  galaxyGroup.add(mesh);
  agentMeshes.push(mesh);
});
galaxyScene.add(galaxyGroup);

/* ============================================================================
   SCENE 02: DIVE THROUGH A WATCH (Mechanical gears -> night city below)
   ============================================================================ */
const watchScene = new THREE.Scene();
watchScene.background = new THREE.Color(0x07080d);
watchScene.environment = envTex;
watchScene.fog = new THREE.FogExp2(0x07080d, 0.032);

const matSteel = new THREE.MeshPhysicalMaterial({ color: 0xd8dce3, metalness: 0.94, roughness: 0.2, clearcoat: 0.35 });
const matGold = new THREE.MeshPhysicalMaterial({ color: 0xd9a85b, metalness: 0.95, roughness: 0.22, clearcoat: 0.4 });
const matDarkBridge = new THREE.MeshStandardMaterial({ color: 0x222630, metalness: 0.85, roughness: 0.36 });
const matRuby = new THREE.MeshPhysicalMaterial({ color: 0xc81d4e, metalness: 0.08, roughness: 0.08, transmission: 0.55, thickness: 0.4 });

function createGear(radius, teeth, thickness, mat) {
  const shape = new THREE.Shape();
  const innerR = radius * 0.86;
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.46;
    const a3 = a0 + step * 0.68;
    const fn = i === 0 ? 'moveTo' : 'lineTo';
    shape[fn](Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    shape.lineTo(Math.cos(a1) * radius, Math.sin(a1) * radius);
    shape.lineTo(Math.cos(a2) * radius, Math.sin(a2) * radius);
    shape.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
  }
  shape.closePath();

  // Center hole
  const hole = new THREE.Path();
  hole.absarc(0, 0, radius * 0.22, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 2 });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -thickness / 2, 0);

  const grp = new THREE.Group();
  grp.add(new THREE.Mesh(geo, mat));

  // Ruby jewel bearing at center
  const jewel = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.16, radius * 0.16, thickness * 1.4, 20), matRuby);
  grp.add(jewel);
  return grp;
}

const watchGroup = new THREE.Group();
// Outer brushed bezel ring
const bezel = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.34, 20, 72), matSteel);
bezel.rotation.x = Math.PI / 2;
watchGroup.add(bezel);

// Skeletonized movement bridges
for (let i = 0; i < 3; i++) {
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.16, 0.48), matDarkBridge);
  bridge.rotation.y = (i * Math.PI) / 3;
  bridge.position.y = -0.75;
  watchGroup.add(bridge);
}

// 7 interlocking gears at layered depths
const gearSpecs = [
  { r: 2.35, t: 28, x: -2.1, y: 0.4,  z: -0.6, speed:  0.42, mat: matGold },
  { r: 1.55, t: 18, x:  1.62, y: 0.4, z: -0.6, speed: -0.65, mat: matSteel },
  { r: 1.85, t: 22, x:  0.35, y: -0.25, z: 2.15, speed: 0.54, mat: matGold },
  { r: 1.25, t: 16, x: -2.55, y: -0.25, z: 2.35, speed: -0.74, mat: matSteel },
  { r: 2.1,  t: 24, x:  2.7,  y: -1.1, z: 1.9, speed:  0.48, mat: matGold },
  { r: 1.45, t: 18, x: -0.9,  y: -1.6, z: -2.6, speed: -0.64, mat: matSteel },
  { r: 1.15, t: 14, x:  1.45, y: -2.1, z: -2.3, speed:  0.85, mat: matGold },
];

const gears = gearSpecs.map((g) => {
  const mesh = createGear(g.r, g.t, 0.24, g.mat);
  mesh.position.set(g.x, g.y, g.z);
  mesh.userData = { speed: g.speed };
  watchGroup.add(mesh);
  return mesh;
});

// Oscillating balance wheel
const balanceWheel = new THREE.Group();
balanceWheel.position.set(-2.3, 0.95, -2.5);
const bRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.08, 12, 36), matGold);
bRing.rotation.x = Math.PI / 2;
balanceWheel.add(bRing);
const bBar = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.08, 0.14), matSteel);
balanceWheel.add(bBar);
watchGroup.add(balanceWheel);

// Night city grid deep beneath the watch movement (y = -15)
const cityGroup = new THREE.Group();
cityGroup.position.y = -15;
const bldgMat = new THREE.MeshStandardMaterial({ color: 0x111521, metalness: 0.5, roughness: 0.5 });
const winMatWarm = new THREE.MeshBasicMaterial({ color: 0xf5b84b });
const winMatCool = new THREE.MeshBasicMaterial({ color: 0x60a5fa });

for (let gx = -5; gx <= 5; gx++) {
  for (let gz = -5; gz <= 5; gz++) {
    if (Math.abs(gx) <= 1 && Math.abs(gz) <= 1) continue; // open central avenue for dive
    const h = 1.4 + ((Math.abs(gx * 17 + gz * 31) % 7) * 0.72);
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.15, h, 1.15), bldgMat);
    b.position.set(gx * 2.1, h / 2, gz * 2.1);
    cityGroup.add(b);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.95), (gx + gz) % 2 === 0 ? winMatWarm : winMatCool);
    cap.position.set(gx * 2.1, h + 0.05, gz * 2.1);
    cityGroup.add(cap);
  }
}
// Glowing street grid lines
const gridHelper = new THREE.GridHelper(28, 28, 0x3b82f6, 0x1e293b);
cityGroup.add(gridHelper);
watchGroup.add(cityGroup);

const wKey = new THREE.DirectionalLight(0xfff1d6, 2.4);
wKey.position.set(6, 12, 7);
const wFill = new THREE.PointLight(0x60a5fa, 3.0, 28);
wFill.position.set(-5, -8, 4);
watchScene.add(watchGroup, wKey, wFill);

/* ============================================================================
   SCENE 03: RIDE INSIDE A WAVE (Real-time GLSL sunlit curling ocean barrel)
   ============================================================================ */
const waveScene = new THREE.Scene();
const waveCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const waveUniforms = {
  uTime: { value: 0 },
  uRes: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
  uSteer: { value: new THREE.Vector2(0, 0) },
};

const waveMat = new THREE.ShaderMaterial({
  uniforms: waveUniforms,
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `,
  fragmentShader: `
    precision highp float;
    varying vec2 vUv;
    uniform float uTime;
    uniform vec2 uRes;
    uniform vec2 uSteer;

    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p); vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                 mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
    }
    float fbm(vec2 p) {
      float v = 0.0; float a = 0.5;
      for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.05; a *= 0.5; }
      return v;
    }

    void main() {
      vec2 p = (vUv - 0.5) * vec2(uRes.x / max(uRes.y, 1.0), 1.0);
      p -= uSteer * 0.12;

      // Polar tunnel coordinates for the curling wave barrel
      vec2 center = vec2(0.06, -0.02);
      vec2 q = p - center;
      float r = length(q);
      float ang = atan(q.y, q.x);

      // Barrel opening mask (bright golden-blue exit ahead)
      float exitMask = smoothstep(0.36, 0.14, r);

      // Sunlit sky through the barrel mouth
      vec3 sky = mix(vec3(0.45, 0.82, 0.94), vec3(0.98, 0.92, 0.78), smoothstep(-0.15, 0.22, q.y));
      float sun = exp(-length(q - vec2(0.05, 0.06)) * 10.0);
      sky += vec3(1.0, 0.95, 0.8) * sun * 0.9;

      // Swirling water wall along the inside of the tube
      float zDepth = 0.65 / max(r, 0.08);
      vec2 flowUv = vec2(ang * 2.2, zDepth * 1.4 - uTime * 2.1);
      float ripples = fbm(flowUv * 1.8);
      float streaks = fbm(vec2(ang * 5.0, zDepth * 0.7 - uTime * 3.0));

      // Subsurface turquoise glow near the upper lip, deep teal-navy below
      float lipLight = smoothstep(-0.35, 0.65, sin(ang - 0.35)) * smoothstep(0.85, 0.2, r);
      vec3 deepWater = vec3(0.015, 0.13, 0.22);
      vec3 midTeal = vec3(0.04, 0.48, 0.58);
      vec3 sssGlow = vec3(0.28, 0.86, 0.82);

      vec3 wall = mix(deepWater, midTeal, clamp(lipLight + ripples * 0.35, 0.0, 1.0));
      wall = mix(wall, sssGlow, pow(lipLight, 2.0) * 0.75);

      // Animated white seafoam ribbons along the curling lip and floor
      float foamBand = smoothstep(0.62, 0.82, streaks + (1.0 - abs(sin(ang))) * 0.18);
      wall = mix(wall, vec3(0.92, 0.97, 0.99), foamBand * 0.58 * smoothstep(0.15, 0.45, r));

      vec3 col = mix(wall, sky, exitMask);
      // Subtle warm vignette
      col *= 1.0 - smoothstep(0.55, 1.25, r) * 0.35;
      gl_FragColor = vec4(col, 1.0);
    }
  `,
});
waveScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), waveMat));

/* ============================================================================
   INTERACTION, SCENE SWITCHING & MAIN LOOP
   ============================================================================ */
const META = {
  galaxy: {
    num: '01 / 03 · Item 89 (DhX_A3hJSUu)',
    title: 'Your AI team is a galaxy',
    caption: 'Drag to orbit. Click any bright star to inspect the agent behind it.',
  },
  watch: {
    num: '02 / 03 · Item 89 (DhX_A3hJSUu)',
    title: 'Dive through a watch',
    caption: 'Drag the depth slider or let Auto camera dive through turning gears into the city below.',
  },
  wave: {
    num: '03 / 03 · Item 89 (DhX_A3hJSUu)',
    title: 'Ride inside a wave',
    caption: 'Move your pointer to steer inside the curling ocean barrel.',
  },
};

function setScene(mode) {
  activeMode = mode;
  document.querySelectorAll('.dock-btn').forEach((b) => b.classList.toggle('is-on', b.dataset.scene === mode));
  sceneNum.textContent = META[mode].num;
  sceneTitle.textContent = META[mode].title;
  sceneCaption.textContent = META[mode].caption;
  agentCard.hidden = true;
  diveRail.hidden = mode !== 'watch';
  controls.enabled = mode !== 'wave';

  if (mode === 'galaxy') {
    camera.position.set(0, 8.5, 18.5);
    controls.target.set(0, 0, 0);
  } else if (mode === 'watch') {
    camera.position.set(0.2, 8.2, 5.2);
    controls.target.set(0, -1.5, 0);
  }
  controls.update();
}

document.querySelectorAll('.dock-btn').forEach((btn) => {
  btn.addEventListener('click', () => setScene(btn.dataset.scene));
});

btnAutoCam.addEventListener('click', () => {
  autoCam = !autoCam;
  btnAutoCam.textContent = autoCam ? 'Camera: Auto' : 'Camera: Manual';
});

btnPause.addEventListener('click', () => {
  paused = !paused;
  btnPause.textContent = paused ? 'Resume' : 'Pause';
});

document.getElementById('btnCloseAgent').addEventListener('click', () => {
  agentCard.hidden = true;
});

diveSlider.addEventListener('input', () => {
  autoCam = false;
  btnAutoCam.textContent = 'Camera: Manual';
});

// Raycaster for clicking agent stars in Scene 01
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const steerTarget = new THREE.Vector2();

canvas.addEventListener('pointermove', (e) => {
  const nx = (e.clientX / window.innerWidth) * 2 - 1;
  const ny = -(e.clientY / window.innerHeight) * 2 + 1;
  steerTarget.set(nx, ny);
});

canvas.addEventListener('click', (e) => {
  if (activeMode !== 'galaxy') return;
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(agentMeshes, false);
  if (hits.length > 0) {
    const ag = hits[0].object.userData.agent;
    agentName.textContent = ag.name;
    agentStatus.textContent = ag.status;
    agentTask.textContent = ag.task;
    agentDot.style.background = `#${ag.color.toString(16).padStart(6, '0')}`;
    agentCard.hidden = false;
  }
});

window.addEventListener('keydown', (e) => {
  if (e.key === '1') setScene('galaxy');
  else if (e.key === '2') setScene('watch');
  else if (e.key === '3') setScene('wave');
  else if (e.code === 'Space') {
    e.preventDefault();
    paused = !paused;
    btnPause.textContent = paused ? 'Resume' : 'Pause';
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  waveUniforms.uRes.value.set(window.innerWidth, window.innerHeight);
});

setScene('galaxy');

let prev = null;
function animate(now) {
  if (prev === null) prev = now;
  const dt = Math.max(0, Math.min(0.05, (now - prev) / 1000));
  prev = now;
  if (!paused) clockTime += dt;

  if (activeMode === 'galaxy') {
    galaxyGroup.rotation.y = clockTime * 0.075;
    if (autoCam) {
      camera.position.x = Math.sin(clockTime * 0.14) * 16.5;
      camera.position.z = Math.cos(clockTime * 0.14) * 16.5;
      camera.position.y = 7.4 + Math.sin(clockTime * 0.25) * 1.4;
      camera.lookAt(0, 0, 0);
    } else {
      controls.update();
    }
    renderer.render(galaxyScene, camera);
  } else if (activeMode === 'watch') {
    gears.forEach((g) => {
      g.rotation.y = clockTime * g.userData.speed;
    });
    balanceWheel.rotation.y = Math.sin(clockTime * 11.5) * 1.4;

    let depth = Number(diveSlider.value);
    if (autoCam) {
      depth = (Math.sin(clockTime * 0.35 - Math.PI / 2) + 1) * 0.5;
      diveSlider.value = depth.toFixed(3);
    }
    diveReadout.textContent = depth < 0.45 ? 'Gears' : depth < 0.78 ? 'Descent' : 'Night city';

    if (autoCam) {
      camera.position.set(
        Math.sin(depth * Math.PI * 1.4) * (3.2 - depth * 2.0),
        8.0 - depth * 17.8,
        4.6 - depth * 2.2
      );
      camera.lookAt(0, -2.5 - depth * 12.0, 0);
    } else {
      camera.position.y = 8.0 - depth * 17.8;
      controls.target.y = -2.5 - depth * 12.0;
      controls.update();
    }
    renderer.render(watchScene, camera);
  } else {
    waveUniforms.uTime.value = clockTime;
    waveUniforms.uSteer.value.lerp(steerTarget, 0.08);
    renderer.render(waveScene, waveCam);
  }

  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
