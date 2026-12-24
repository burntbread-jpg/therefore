// THEREFORE 홈의 3D: 연필을 감고 쌓여 올라가는 글 카드.
// 보기 세 가지: 0 시간의 나선(기본) · 1 카드 목록함 · 2 나선 은하. 시안: drafts/e-kinds.html
// 3D 문법은 ELSEWHERE 지구본과 같다(docs/FAMILY.md 3절).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export async function initSpiral(stage) {

  /* ───────── 데이터: 페이지가 data-spiral 속성으로 넘겨준다 ───────── */
  const C = { paper: '#F6F3ED', sheet: '#FBF9F4', linen: '#E4E0D6', taupe: '#A69D8D', olive: '#4F594C', ink: '#24231F', caption: '#69655F' };
  const DATA = JSON.parse(stage.dataset.spiral);
  const KINDS = DATA.kinds; // [{ name, topic, color, count }] 매체. 글이 없는 매체도 들어 있다
  const POSTS = DATA.notes.map((n, i) => ({ ...n, i })); // 오래된 글부터. rank: 같은 매체 안의 순서(1부터)
  const N = POSTS.length;
  if (!N) return;

  /* ───────── HTML 부분: 범례, 패널 ───────── */
  const legend = stage.querySelector('.legend');
  const panel = stage.querySelector('.panel');
  const ruler = stage.querySelector('.ruler');
  const picker = document.querySelector('.views');
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  KINDS.forEach((s, k) => {
    const b = el('button'); b.type = 'button'; b.dataset.k = k; b.setAttribute('aria-pressed', 'false'); b.disabled = !s.count;
    const i = el('i'); i.style.background = s.color;
    b.append(i, s.name, el('span', '', String(s.count))); legend.append(b);
  });
  function showPanel(p, chosen) {
    stage.classList.toggle('picked', !!p);
    if (!p) p = POSTS[N - 1];
    const s = KINDS[p.s], meta = el('p', 'meta'), sw = el('i'); sw.style.background = s.color;
    meta.append(sw, [!chosen && p.i === N - 1 ? '가장 최근 글' : '', s.name, p.sub].filter(Boolean).join(' · '));
    const row = el('p', 'row'), link = el('a', 'hit', '읽기 →'); link.href = p.url;
    row.append(el('span', 'num', `${p.label} · No.${String(p.i + 1).padStart(2, '0')}`), link);
    panel.replaceChildren(meta, el('h3', '', p.title), ...(p.therefore ? [el('p', 'verdict', p.therefore)] : []), row);
  }
  showPanel(null);

  /* ───────── 3D ───────── */
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  } catch (e) {
    stage.querySelector('.fallback').hidden = false; picker.hidden = true;
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(C.paper, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  stage.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(C.paper, 10, 24);
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xfffcf4, 0xd9d2c3, 0.55));
  const sun = new THREE.DirectionalLight(0xffffff, 0.7);
  sun.position.set(-5, 9, 7);
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0xfff4e2, 0.35);
  rim.position.set(6, 2, -6);
  scene.add(rim);

  await document.fonts.load('400 76px "Noto Serif KR"', '가나다');
  await document.fonts.load('300 64px "Manrope"', '0123');
  const ANISO = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  const tex = (canvas) => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; return t; };
  const rand = (() => { let s = 1960; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

  /* 카드 앞면: 번호, 시리즈, 제목, 날짜. 종이 섬유 결을 아주 옅게. */
  // 카드 그림은 1024×640 좌표로 그리고, 실제 크기(px)는 따로 정한다.
  // 평소: 데스크톱 640×400, 휴대폰 512×320. 고른 카드만 1024×640으로 바꿔 끼운다.
  const LO_W = matchMedia('(max-width: 720px)').matches ? 512 : 640;
  function frontTexture(p, px = LO_W) {
    const w = 1024, h = 640, cv = document.createElement('canvas');
    cv.width = px; cv.height = Math.round(px * 0.625);
    const g = cv.getContext('2d');
    g.scale(px / w, px / w);
    g.fillStyle = C.sheet; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 2200; k++) { g.fillStyle = `rgba(110,98,78,${rand() * 0.05})`; g.fillRect(rand() * w, rand() * h, 1 + rand() * 2.5, 1); }
    g.strokeStyle = C.linen; g.lineWidth = 3; g.strokeRect(1.5, 1.5, w - 3, h - 3);
    const s = KINDS[p.s];
    g.fillStyle = '#857C6D'; g.font = '300 66px Manrope'; g.textBaseline = 'alphabetic'; // 큰 글자 대비 3:1 이상
    g.fillText(String(p.i + 1).padStart(2, '0'), 64, 124);
    g.fillStyle = s.color; g.font = '500 30px "Noto Serif KR"'; g.textAlign = 'right';
    g.fillText(s.name, w - 64, 112);
    g.fillStyle = C.linen; g.fillRect(64, 156, w - 128, 2);
    g.textAlign = 'left'; g.fillStyle = C.ink; g.font = '400 70px "Noto Serif KR"';
    const words = p.title.split(' '); const lines = []; let cur = '';
    for (const word of words) { const t = cur ? cur + ' ' + word : word; if (g.measureText(t).width > w - 128 && cur) { lines.push(cur); cur = word; } else cur = t; }
    lines.push(cur);
    lines.slice(0, 3).forEach((l, k) => g.fillText(l, 64, 262 + k * 96));
    if (p.therefore && lines.length < 3) { // '그러므로' 한 줄. 넘치면 말줄임
      g.fillStyle = C.caption; g.font = '400 34px "Noto Serif KR"';
      const room = lines.length === 1 ? 3 : 2, out = []; let t = '';
      for (const word of p.therefore.split(' ')) { const n = t ? t + ' ' + word : word; if (t && g.measureText(n).width > w - 128) { out.push(t); t = word; } else t = n; }
      out.push(t); if (out.length > room) { out.length = room; out[room - 1] += '…'; }
      out.forEach((l, k) => g.fillText(l, 64, 262 + lines.length * 96 - 26 + k * 50));
    }
    g.fillStyle = C.linen; g.fillRect(64, h - 112, w - 128, 2);
    g.fillStyle = C.caption; g.font = '400 30px Manrope'; g.fillText(p.label, 64, h - 58);
    g.textAlign = 'right'; g.font = '400 30px "Noto Serif KR"'; g.fillText(p.form, w - 64, h - 58);
    return tex(cv);
  }
  /* 카드 뒷면: 공책 줄. */
  const backTex = (() => {
    const w = 512, h = 320, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d'); g.fillStyle = C.sheet; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(166,157,141,.45)'; for (let y = 52; y < h; y += 26) g.fillRect(28, y, w - 56, 1);
    g.fillStyle = 'rgba(156,126,94,.35)'; g.fillRect(70, 0, 1, h);
    return tex(cv);
  })();

  /* 나선 배치 */
  const R = 2.9, TURN = 11, STEP = 0.3, TOP = (N - 1) * STEP;
  const RC = 3.5, CSTEP = 1.05;
  const CARD_W = 1.5, CARD_H = 0.94;
  const K = KINDS.length;
  const FLOOR = -0.72;
  const cardGeo = new THREE.BoxGeometry(CARD_W, CARD_H, 0.014);
  const tabGeo = new THREE.BoxGeometry(0.3, 0.085, 0.014);

  const cards = POSTS.map((p) => {
    // 조명 대신 종이 그대로(MeshBasic). 깊이는 안개와 각도에 따른 옅은 음영으로만 준다.
    const edge = new THREE.MeshBasicMaterial({ color: '#E9E4D8', transparent: true });
    const front = new THREE.MeshBasicMaterial({ map: frontTexture(p), transparent: true });
    front.userData.lo = front.map;
    const back = new THREE.MeshBasicMaterial({ map: backTex, transparent: true });
    const mesh = new THREE.Mesh(cardGeo, [edge, edge, edge, edge, front, back]);
    const tabMat = new THREE.MeshBasicMaterial({ color: KINDS[p.s].color, transparent: true });
    const tab = new THREE.Mesh(tabGeo, tabMat);
    tab.position.set(-0.6 + p.s * 0.3, CARD_H / 2 + 0.036, 0); // 매체마다 다른 자리의 색인 탭
    const group = new THREE.Group(); group.add(mesh, tab); scene.add(group);
    mesh.userData.card = p.i;
    const a0 = p.i * (Math.PI * 2 / TURN);
    return { p, group, mesh, mats: [edge, front, back, tabMat], a0, y0: p.i * STEP, hover: 0, op: 1 };
  });

  /* 실: 카드 안쪽 가장자리에서 연필까지 */
  const threadGeo = new THREE.BufferGeometry();
  const tPos = new Float32Array(N * 6), tCol = new Float32Array(N * 8);
  threadGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
  threadGeo.setAttribute('color', new THREE.BufferAttribute(tCol, 4));
  const threads = new THREE.LineSegments(threadGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true }));
  scene.add(threads);
  const taupe = new THREE.Color(C.taupe);

  /* 바닥: 원형으로 흐려지는 원고지 칸 */
  (() => {
    const n = 2048, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const g = cv.getContext('2d');
    g.strokeStyle = 'rgba(166,157,141,.55)'; g.lineWidth = 2;
    const cell = n / 36;
    for (let k = 0; k <= 36; k++) { g.beginPath(); g.moveTo(k * cell, 0); g.lineTo(k * cell, n); g.stroke(); g.beginPath(); g.moveTo(0, k * cell); g.lineTo(n, k * cell); g.stroke(); }
    g.strokeStyle = 'rgba(79,89,76,.35)'; g.lineWidth = 2.5;
    g.beginPath(); g.arc(n / 2, n / 2, R / 20 * n, 0, Math.PI * 2); g.stroke();
    g.globalCompositeOperation = 'destination-in';
    const rg = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    rg.addColorStop(0, 'rgba(0,0,0,1)'); rg.addColorStop(0.45, 'rgba(0,0,0,.75)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(0, 0, n, n);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshBasicMaterial({ map: tex(cv), transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = FLOOR; scene.add(m);
  })();

  /* 연필: 지우개를 바닥에 두고 서서, 심이 가장 최근 글을 가리킨다.
     깎은 부분은 원뿔이 육각 몸통을 깎아 낸 모양을 그대로 계산한다(칠과 나무 사이의 물결 경계). */
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; // 연필(Standard 재질)에만 은은한 반사
  const APO = 0.118;                         // 육각 몸통 맞변 반지름(맞변 거리 0.236)
  const SLOPE = 0.25;                        // 깎은 원뿔의 기울기(반지름/길이)
  const LEAD = 0.12;                         // 드러난 심의 길이
  const SHARP = 0.92;                        // 끝부분 조각의 길이
  const hexR = (t) => APO / Math.cos(((t % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6);
  const PAINT = new THREE.Color('#566451'), PAINT_HI = new THREE.Color('#61705B');
  const WOOD = new THREE.Color('#DDBF94'), WOOD_DK = new THREE.Color('#C9A779');
  const GRAPHITE = new THREE.Color('#38383A');
  function hexTube(height, rows, radiusAt, colorAt) {
    const SEG = 132, pos = [], col = [], idx = [];
    for (let j = 0; j <= rows; j++) {
      const d = (j / rows) * height;          // 꼭대기에서 내려온 거리
      for (let i = 0; i <= SEG; i++) {
        const t = (i / SEG) * Math.PI * 2;
        const r = radiusAt(t, d);
        pos.push(Math.sin(t) * r, -d, Math.cos(t) * r);
        const c = colorAt(t, d, r); col.push(c.r, c.g, c.b);
      }
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < SEG; i++) {
      const a = j * (SEG + 1) + i, b = a + SEG + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  }
  const faceShade = (t, base, hi) => { const f = Math.floor(((t + Math.PI / 6) % (Math.PI * 2)) / (Math.PI / 3)); return f % 2 ? base : hi; };
  const tmpCol = new THREE.Color();
  const pencilMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.0, envMapIntensity: 0.42 });
  // 끝부분: 심 → 나무 원뿔 → 물결 경계 → 칠한 육각
  const tipGeo = hexTube(SHARP, 120, (t, d) => Math.min(hexR(t), d * SLOPE), (t, d, r) => {
    if (r < hexR(t) - 1e-4) {
      if (d < LEAD) return GRAPHITE;
      const grain = 0.5 + 0.5 * Math.sin(t * 46 + Math.sin(t * 7) * 2 + d * 9);
      return tmpCol.copy(WOOD).lerp(WOOD_DK, grain * 0.45);
    }
    return faceShade(t, PAINT, PAINT_HI);
  });
  const tipMesh = new THREE.Mesh(tipGeo, pencilMat);
  // 몸통: 같은 육각 단면, 길이는 글 수에 따라 늘어난다
  const bodyMesh = new THREE.Mesh(hexTube(1, 1, (t) => hexR(t), (t) => faceShade(t, PAINT, PAINT_HI)), pencilMat);
  // 금박 글자: 한 면에 얇게
  const foil = (() => {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 1400; const g = cv.getContext('2d');
    g.translate(78, 20); g.rotate(Math.PI / 2); g.fillStyle = '#E2CF9E';
    g.font = '500 44px Manrope'; g.fillText('THEREFORE', 0, 0);
    g.font = '400 40px "Noto Serif KR"'; g.fillText('그러므로', 300, 0);
    g.font = '500 40px Manrope'; g.fillText('HB', 500, 0);
    g.fillRect(600, -14, 2, 2);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 1.09), new THREE.MeshStandardMaterial({ map: tex(cv), transparent: true, metalness: 0.75, roughness: 0.3, envMapIntensity: 1.2 }));
    m.position.set(Math.sin(Math.PI / 6) * (APO + 0.0015), -SHARP - 0.75, Math.cos(Math.PI / 6) * (APO + 0.0015));
    m.rotation.y = Math.PI / 6;
    return m;
  })();
  const tipGroup = new THREE.Group(); tipGroup.add(tipMesh, foil);
  // 금속 고리: 홈이 파인 회전체
  const ferrule = (() => {
    const pts = [new THREE.Vector2(0.135, 0)];
    const grooves = [0.06, 0.1, 0.2, 0.24];
    for (let k = 1; k <= 60; k++) {
      const y = (k / 60) * 0.3;
      const dent = grooves.reduce((m, gy) => Math.max(m, Math.exp(-Math.pow((y - gy) / 0.007, 2))), 0);
      pts.push(new THREE.Vector2(0.142 - dent * 0.008, y));
    }
    pts.push(new THREE.Vector2(0.135, 0.3));
    return new THREE.Mesh(new THREE.LatheGeometry(pts, 72), new THREE.MeshStandardMaterial({ color: '#CFC8B8', metalness: 0.9, roughness: 0.28, envMapIntensity: 1 }));
  })();
  // 지우개: 바닥에 닿는 모서리를 둥글게
  const eraser = (() => {
    const pts = [new THREE.Vector2(0, 0)];
    for (let k = 0; k <= 10; k++) { const a = (k / 10) * Math.PI / 2; pts.push(new THREE.Vector2(0.104 + Math.sin(a) * 0.028, 0.028 - Math.cos(a) * 0.028)); }
    pts.push(new THREE.Vector2(0.132, 0.22), new THREE.Vector2(0, 0.22));
    return new THREE.Mesh(new THREE.LatheGeometry(pts, 64), new THREE.MeshStandardMaterial({ color: '#CDAEA3', roughness: 0.92, envMapIntensity: 0.4 }));
  })();
  const pencil = new THREE.Group(); scene.add(pencil);
  pencil.add(eraser, ferrule, bodyMesh, tipGroup);
  eraser.position.y = FLOOR;
  ferrule.position.y = FLOOR + 0.2;
  function layoutPencil(tipY) {
    const b0 = FLOOR + 0.48, b1 = Math.max(b0 + 0.3, tipY - SHARP);
    tipGroup.position.y = b1 + SHARP;
    bodyMesh.scale.y = b1 - b0; bodyMesh.position.y = b1;
  }

  /* 분필 가루처럼 천천히 떠오르는 점 */
  const dust = (() => {
    const n = 320, pos = new Float32Array(n * 3);
    for (let k = 0; k < n; k++) { const r = 0.6 + Math.sqrt(rand()) * 6.5, a = rand() * Math.PI * 2; pos.set([Math.sin(a) * r, FLOOR + rand() * (TOP + 3), Math.cos(a) * r], k * 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
    const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: C.taupe, size: 0.055, map: tex(cv), transparent: true, opacity: 0.6, depthWrite: false }));
    scene.add(pts); return { pts, pos, n };
  })();

  /* ───────── 매체별 보기 ─────────
     VIEWS[v].place(p) → { pos, quat, scale }: 카드가 갈 자리.
     cam: 카메라(az가 null이면 자유롭게 돈다), width: 화면에 담을 폭, pencil: 연필의 자리와 키. */
  const Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const maxCount = Math.max(1, ...KINDS.map((s) => s.count));
  const line = (pts, color, opacity, loop) => {
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const m = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0 });
    const l = loop ? new THREE.LineLoop(g, m) : new THREE.Line(g, m);
    l.userData.full = opacity; return l;
  };
  function plate(text, sub, color, w = 2.4, center = false) {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const g = cv.getContext('2d');
    const x = center ? 512 : 0; g.textAlign = center ? 'center' : 'left';
    if (color) { g.fillStyle = color; g.fillRect(center ? 452 : 0, 30, 120, 14); }
    g.fillStyle = C.ink; g.font = '400 84px "Noto Serif KR"'; g.fillText(text, x, 142);
    if (sub) { g.fillStyle = C.caption; g.font = '400 42px Manrope'; g.fillText(sub, x, 214); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshBasicMaterial({ map: tex(cv), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    m.userData.full = 1; return m;
  }
  const DRAWERS = 1, GALAXY = 2, VIEWS = [null]; // 0은 시간의 나선

  /* 1. 카드 목록함: 도서관 색인 서랍 다섯 칸. 앞에서 넘겨 보는 카드 */
  VIEWS.push((() => {
    // 글이 늘면 서랍이 끝없이 깊어지지 않게 카드 사이를 좁힌다
    const gapX = 1.95, gapZ = Math.min(0.3, 3.3 / maxCount), rise = Math.min(0.17, 1.5 / maxCount), deco = [], depth = Math.max(1.5, maxCount * gapZ + 0.5), w = 1.72, h = 0.62, zf = 1.5;
    const wall = new THREE.MeshBasicMaterial({ color: '#D9C7A6', transparent: true, opacity: 0 });
    const inner = new THREE.MeshBasicMaterial({ color: '#C9B48F', transparent: true, opacity: 0 });
    KINDS.forEach((s, k) => {
      const x = (k - (K - 1) / 2) * gapX, y = FLOOR + h / 2;
      const add = (geo, mat, px, py, pz) => { const m = new THREE.Mesh(geo, mat.clone()); m.position.set(px, py, pz); m.userData.full = 1; m.userData.solid = true; deco.push(m); return m; };
      add(new THREE.BoxGeometry(w, h, 0.07), wall, x, y, zf);                                  // 앞판
      add(new THREE.BoxGeometry(0.05, h * 0.8, depth), inner, x - w / 2 + 0.025, y - h * 0.1, zf - depth / 2); // 옆판
      add(new THREE.BoxGeometry(0.05, h * 0.8, depth), inner, x + w / 2 - 0.025, y - h * 0.1, zf - depth / 2);
      add(new THREE.BoxGeometry(w, h * 0.8, 0.05), inner, x, y - h * 0.1, zf - depth);
      // 이름표 틀(금속)과 종이 이름표, 손잡이
      add(new THREE.BoxGeometry(1.06, 0.33, 0.02), new THREE.MeshBasicMaterial({ color: '#8E7C5C', transparent: true }), x, y + 0.08, zf + 0.045);
      add(new THREE.BoxGeometry(1.0, 0.27, 0.022), new THREE.MeshBasicMaterial({ color: C.sheet, transparent: true }), x, y + 0.08, zf + 0.047);
      const t = plate(s.name, s.topic, null, 1.0, true); t.position.set(x, y + 0.095, zf + 0.062); deco.push(t);
      const knob = add(new THREE.SphereGeometry(0.05, 20, 14), new THREE.MeshBasicMaterial({ color: '#7A6746', transparent: true }), x, y - 0.18, zf + 0.07); knob.scale.z = 0.7;
    });
    return {
      deco, cam: { az: 0, elev: 0.46, y: 0.35, front: 1.6, width: 12.6, nw: 3.5, pan: 4.1, height: 4.6 },
      pencil: { x: (K / 2) * gapX + 0.5, z: 0.6, top: 2.3 },
      // 새 글이 앞쪽. 뒤로 갈수록 조금씩 높여 번호와 제목 줄이 보이게 한다.
      place: (p) => { const back = KINDS[p.s].count - p.rank; return { pos: V((p.s - (K - 1) / 2) * gapX, FLOOR + 0.62 + back * rise, zf - 0.28 - back * gapZ), quat: Q(-0.2, 0, 0), scale: 1, az: 0 }; },
    };
  })());

  /* 2. 나선 은하: 나선이 팔 다섯 개의 은하로 눕는다. 가운데 연필이 은하의 핵 */
  VIEWS.push((() => {
    const step = Math.min(0.66, 5.6 / maxCount), past = Math.max(1.15, 1.05 / step), reach = 1.25 + (maxCount + past) * step; // past: 마지막 카드에서 이름표까지
    const deco = [], arm = (k, t) => { const r = 1.25 + t * step, a = k * Math.PI * 2 / K + Math.log(r) * 1.25; return V(Math.sin(a) * r, FLOOR + 0.12, Math.cos(a) * r); };
    KINDS.forEach((s, k) => {
      const pts = []; for (let j = 0; j <= 80; j++) pts.push(arm(k, j / 80 * (s.count + 0.3)).setY(FLOOR + 0.04));
      if (s.count) deco.push(line(pts, s.color, 0.6));
      const e = arm(k, s.count + past), m = plate(s.name, `${s.topic} · ${s.count}`, s.color, 2.5, true);
      m.position.set(e.x, FLOOR + 0.05, e.z); m.rotation.set(-Math.PI / 2, 0, 0); deco.push(m);
    });
    return {
      deco, cam: { az: 0, free: true, still: true, elev: 0.98, y: FLOOR - 0.75, width: Math.max(8.5, reach * 1.82), nw: Math.max(6, reach * 1.28), height: Math.max(7.6, reach * 1.67) },
      pencil: { x: 0, z: 0, top: 1.5 },
      // 새 글일수록 중심에서 멀다. 카드는 위를 보고 살짝 일어서 있어 앞에서 읽힌다.
      place: (p) => { const e = arm(p.s, p.rank - 0.5); return { pos: V(e.x, FLOOR + 0.3 + p.i * 0.006, e.z), quat: Q(-1.02, 0, (p.i * 37 % 9 - 4) * 0.02), scale: Math.min(0.88, 0.5 + step * 0.6), az: 0 }; },
    };
  })());

  VIEWS.slice(1).forEach((v) => {
    v.at = POSTS.map((p) => v.place(p));
    v.deco.forEach((m) => { m.visible = false; scene.add(m); });
  });

  /* ───────── 상태와 조작 ───────── */
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  // 화면 주사율과 무관한 감쇠: 60Hz에서 한 프레임에 k만큼 다가가던 움직임과 같은 빠르기
  const damp = (k, dt) => 1 - Math.pow(1 - k, dt * 60);
  const lerpAngle = (a, b, k) => { let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * k; };
  const MORPH_STAGGER = 0.009, MORPH_DUR = 0.6, MORPH_TOTAL = (N - 1) * MORPH_STAGGER + MORPH_DUR;
  // 쌓이는 연출은 첫 방문에만. 다시 오면 바로 완성된 나선을 보여 준다.
  let seenBefore = false;
  try { seenBefore = localStorage.getItem('therefore-spiral-seen') === '1'; localStorage.setItem('therefore-spiral-seen', '1'); } catch (e) { /* 저장소를 쓸 수 없어도 그대로 동작 */ }
  const st = {
    build: reduced || seenBefore ? N : 0, morphT: 0, mode: 0, view: 1, next: 0,
    az: ((N - 1) * (Math.PI * 2 / TURN)) % (Math.PI * 2) - 0.25, azV: 0, azT: null, y: reduced || seenBefore ? TOP : 0, yT: TOP, elev: 0.13, dist: 12, baseDist: 12,
    cardScale: 1, hover: -1, sel: -1, filter: -1, dragging: false, lastInput: -1e9, visible: true,
  };

  const HOME_AZ = ((N - 1) * (Math.PI * 2 / TURN)) % (Math.PI * 2) - 0.25;
  function fit() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const v = THREE.MathUtils.degToRad(camera.fov) / 2, hh = Math.atan(Math.tan(v) * camera.aspect);
    // 휴대폰처럼 좁은 화면: 나선 양옆이 조금 잘리더라도 앞쪽 카드가 화면 폭의 절반 가까이 되게.
    const narrow = w <= 720;
    st.cardScale = narrow ? 1.15 : 1;
    if (narrow && !st.narrow) st.az = ((N - 1) * (Math.PI * 2 / TURN)) % (Math.PI * 2); // 가장 최근 카드가 정면
    st.narrow = narrow;
    pencil.scale.set(narrow ? 0.7 : 1, 1, narrow ? 0.7 : 1);
    st.tanH = Math.tan(hh); st.tanV = Math.tan(v);
    st.baseDist = narrow ? (R - 0.5) / Math.tan(hh) * 0.86 : Math.max(11.5, (R + 1.5) / Math.tan(hh));
  }
  fit(); new ResizeObserver(fit).observe(stage);
  new IntersectionObserver((e) => { st.visible = e[0].isIntersecting; }).observe(stage);

  const viewButtons = [...picker.querySelectorAll('[data-view]')];
  function enter(v) { // v번 보기로 펼친다
    st.view = v; st.mode = 1; st.panT = VIEWS[v].cam.pan ?? 0; // 휴대폰에서는 가장 최근 달·마지막 서랍부터
    const c = VIEWS[v].cam; st.azT = c.az;
    if (c.free) setTimeout(() => { if (st.mode === 1 && st.view === v && st.sel < 0) st.azT = null; }, 1600);
    if (reduced) st.morphT = MORPH_TOTAL;
  }
  const hintEl = stage.querySelector('.hint'), hintHome = hintEl.innerHTML;
  function setView(v) {
    hintEl.innerHTML = v ? '<span>드래그해 둘러보기<br></span>카드를 누르면 글로 넘어갑니다' : hintHome;
    st.sel = -1; sharpen(-1); st.azT = null; st.next = 0;
    viewButtons.forEach((b) => { b.setAttribute('aria-checked', String(+b.dataset.view === v)); b.tabIndex = +b.dataset.view === v ? 0 : -1; });
    ruler.hidden = v > 0; stage.classList.toggle('flat', v > 0);
    if (v === 0) { st.mode = 0; st.yT = TOP; st.azT = HOME_AZ; if (reduced) st.morphT = 0; setTimeout(() => { if (st.mode === 0 && st.sel < 0) st.azT = null; }, 1600); }
    else if (st.morphT > 0.05 && st.view !== v && !reduced) { st.mode = 0; st.next = v; } // 다른 보기에서 올 때는 나선을 거쳐 간다
    else enter(v);
    showPanel(null);
  }
  viewButtons.forEach((b, i) => {
    b.onclick = () => setView(+b.dataset.view);
    b.onkeydown = (e) => { // 라디오 묶음처럼 화살표로 옮긴다
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
      e.preventDefault(); const n = viewButtons[(i + d + viewButtons.length) % viewButtons.length]; n.focus(); n.click();
    };
  });
  legend.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const k = +b.dataset.k; st.filter = st.filter === k ? -1 : k;
    legend.classList.toggle('filtered', st.filter >= 0);
    legend.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(+x.dataset.k === st.filter)));
  });

  let hiCard = -1;
  function sharpen(i) { if (i < 0 && st.narrow) i = N - 1; // 휴대폰에서는 정면의 최근 카드가 곧 글 정보라 늘 선명하게
    // 고른 카드만 선명한 그림으로, 이전 것은 원래대로 돌리고 메모리를 비운다
    if (hiCard >= 0 && hiCard !== i) { const m = cards[hiCard].mats[1]; m.map.dispose(); m.map = m.userData.lo; m.needsUpdate = true; hiCard = -1; }
    if (i >= 0 && hiCard !== i) { const m = cards[i].mats[1]; m.map = frontTexture(cards[i].p, 1024); m.needsUpdate = true; hiCard = i; }
  }
  sharpen(-1);
  const announce = stage.querySelector('.announce');
  function select(i) {
    st.sel = i;
    sharpen(i);
    ruler.hidden = st.mode === 1 || (st.narrow && i >= 0); // 휴대폰에서 카드를 고른 동안은 자를 숨긴다
    if (i < 0) { showPanel(null); announce.textContent = ''; return; }
    { const p = POSTS[i]; announce.textContent = `${KINDS[p.s].name}, ${p.title}, ${p.label}`; }
    const c = cards[i], k = st.mode;
    const at = k ? VIEWS[st.view].at[i] : null;
    st.azT = at ? at.az : c.a0;
    st.yT = at ? at.pos.y + (st.view === DRAWERS ? 0.85 : 0) + (st.narrow ? 0.12 : 0) : c.y0;
    showPanel(c.p, true);
  }

  /* 자(ruler): 달마다 긴 눈금, 글마다 짧은 눈금 */
  (() => {
    const bodyEl = ruler.querySelector('.body');
    let lastM = -1;
    const manyYears = POSTS.some((p) => p.year !== POSTS[0].year); // 여러 해에 걸치면 연도도 적는다
    POSTS.forEach((p) => {
      const t = document.createElement('span'); const m = p.year * 12 + p.month;
      t.className = 'tick' + (m !== lastM ? ' m' : ''); t.style.bottom = `${p.i / Math.max(1, N - 1) * 100}%`; bodyEl.append(t);
      if (m !== lastM) { const l = document.createElement('span'); l.className = 'lab'; l.textContent = manyYears ? `${p.year}.${p.month + 1}` : `${p.month + 1}월`; l.style.bottom = `${p.i / Math.max(1, N - 1) * 100}%`; ruler.append(l); lastM = m; }
    });
    const now = document.createElement('span'); now.className = 'now'; ruler.append(now); st.nowEl = now;
    const setFrom = (e) => { const r = ruler.getBoundingClientRect(); st.yT = clamp(1 - (e.clientY - r.top) / r.height) * TOP; st.sel = -1; st.azT = null; st.lastInput = performance.now(); };
    ruler.addEventListener('pointerdown', (e) => { ruler.setPointerCapture(e.pointerId); setFrom(e); ruler.onpointermove = setFrom; });
    ruler.addEventListener('pointerup', () => { ruler.onpointermove = null; });
  })();

  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  const meshes = cards.map((c) => c.mesh);
  function pick(e) {
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(meshes).find((h) => st.filter < 0 || cards[h.object.userData.card].p.s === st.filter); // 걸러서 흐려진 카드는 지나친다
    return hit ? hit.object.userData.card : -1;
  }
  const cvs = renderer.domElement;
  let down = null;
  cvs.addEventListener('pointerdown', (e) => { st.azV = 0; down = { x: e.clientX, y: e.clientY, moved: 0, type: e.pointerType, t: performance.now() }; st.dragging = true; cvs.classList.add('grabbing'); cvs.setPointerCapture(e.pointerId); });
  cvs.addEventListener('pointermove', (e) => {
    if (down) {
      const dx = e.clientX - down.x, dy = e.clientY - down.y; down.moved += Math.abs(dx) + Math.abs(dy);
      const tNow = performance.now(), vdt = Math.max(0.008, (tNow - down.t) / 1000); down.t = tNow;
      if (st.mode && st.narrow && !VIEWS[st.view].cam.free) { if (st.sel >= 0) { st.panT = VIEWS[st.view].at[st.sel].pos.x; st.sel = -1; sharpen(-1); showPanel(null); } const pl = VIEWS[st.view].cam.pan; st.panT = clamp(st.panT - dx * 0.018, -pl, pl); down.x = e.clientX; down.y = e.clientY; return; } // 넓은 보기는 옆으로 넘긴다
      st.azV = (-dx * 0.0042) / vdt; st.az += -dx * 0.0042; st.azT = null;
      if (down.type !== 'touch' && st.mode === 0) { st.yT = clamp(st.yT + dy * 0.012, 0, TOP); }
      down.x = e.clientX; down.y = e.clientY; st.lastInput = performance.now();
      return;
    }
    const i = pick(e); st.hover = i; cvs.classList.toggle('pointing', i >= 0);
    if (st.sel < 0) showPanel(i >= 0 ? POSTS[i] : null, i >= 0);
  });
  const release = (e) => {
    if (!down) return;
    if (down.moved < (down.type === 'touch' ? 12 : 6)) {
      const i = pick(e);
      if (i < 0) select(-1);
      else if (e.metaKey || e.ctrlKey) window.open(POSTS[i].url, '_blank', 'noopener');
      else location.href = POSTS[i].url; // 카드를 누르면 바로 글로
    }
    down = null; st.dragging = false; cvs.classList.remove('grabbing'); st.lastInput = performance.now();
  };
  cvs.addEventListener('pointerup', release);
  cvs.addEventListener('pointercancel', () => { down = null; st.dragging = false; cvs.classList.remove('grabbing'); });
  cvs.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') st.over = true; });
  cvs.addEventListener('pointerleave', () => { st.over = false; if (!down) { st.hover = -1; cvs.classList.remove('pointing'); if (st.sel < 0) showPanel(null); } });
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const cur = st.sel >= 0 ? st.sel : (e.key === 'ArrowDown' ? N - 1 : N - 2);
      select(clamp(cur + (e.key === 'ArrowUp' ? 1 : -1), 0, N - 1));
    } else if (e.key === 'Enter' && e.target === stage && st.sel >= 0) location.href = POSTS[st.sel].url;
    else if (e.key === 'Escape') select(-1);
  });

  /* ───────── 매 프레임 ───────── */
  const qa = new THREE.Quaternion(), eu = new THREE.Euler(), fw = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const v3 = new THREE.Vector3(), nrm = new THREE.Vector3(), dir = new THREE.Vector3();
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!st.visible) return;

    // 처음: 카드가 아래에서부터 한 장씩 쌓이고, 카메라와 연필심이 함께 올라간다.
    if (st.build < N) { st.build = Math.min(N, st.build + dt * 17); st.yT = Math.max(0, (st.build - 1) * STEP); }
    // 시간의 나선 ↔ 과목별 기둥
    if (!reduced) st.morphT = clamp(st.morphT + (st.mode ? dt : -dt), 0, MORPH_TOTAL);
    if (st.next && st.morphT <= 0) { const v = st.next; st.next = 0; enter(v); }
    const mk = st.morphT / MORPH_TOTAL, view = VIEWS[st.view], cam = view.cam;

    threads.visible = mk < 0.02; // 실은 시간의 나선에만. 다른 보기에서는 고른 카드 위를 가로지른다

    // 카메라
    const idle = !st.dragging && now - st.lastInput > 2600;
    if (st.azT !== null) st.az = lerpAngle(st.az, st.azT, damp(0.07, dt));
    else if (!st.dragging) { st.az += st.azV * dt; st.azV *= Math.exp(-5 * dt); if (idle && !reduced && st.sel < 0 && !st.over && !st.narrow && (st.mode === 0 || (cam.free && !cam.still))) st.az += dt * 0.07; }
    if (st.mode === 1 && st.sel < 0) st.yT = cam.y;
    st.y += (st.yT - st.y) * (reduced ? 1 : damp(0.07, dt));
    const selPos = st.sel >= 0 && st.mode ? view.at[st.sel].pos : null;
    const viewDist = Math.max((st.narrow ? cam.nw : cam.width) / 2 / st.tanH, cam.height * (st.narrow ? (cam.free ? 1.1 : 1.45) : 1) / 2 / st.tanV) + (cam.front ?? (st.narrow ? 0.6 : 2.2));
    const selDist = (st.narrow ? 6.4 : 5) + (st.view === DRAWERS ? 0.8 : 0);
    const distT = st.mode ? (selPos ? selDist : viewDist) : st.baseDist - (st.sel >= 0 ? (st.narrow ? 2 : 4.2) : 0); // 휴대폰은 카드가 화면 폭의 약 70%가 되는 데서 멈춘다
    st.dist += (distT - st.dist) * damp(0.06, dt);
    const elevT = st.mode ? (selPos ? (st.view === GALAXY ? 0.98 : cam.elev * 0.6) : cam.elev) : (st.sel >= 0 ? 0.05 : 0.2);
    st.elev += (elevT - st.elev) * damp(0.06, dt);
    camera.position.set(Math.sin(st.az) * st.dist * Math.cos(st.elev), st.y + Math.sin(st.elev) * st.dist, Math.cos(st.az) * st.dist * Math.cos(st.elev));
    // 카드를 고르면 카메라가 그 카드를 중심으로 바라본다. 휴대폰의 넓은 보기는 옆으로 넘긴 만큼 옮긴다
    const panX = !st.mode ? 0 : selPos ? selPos.x : cam.free ? 0 : (st.narrow ? clamp(st.panT, -cam.pan, cam.pan) : 0); st.panX = (st.panX ?? 0) + (panX - (st.panX ?? 0)) * damp(0.08, dt);
    st.panZ = (st.panZ ?? 0) + ((selPos ? selPos.z : 0) - (st.panZ ?? 0)) * damp(0.08, dt);
    camera.position.x += st.panX; camera.position.z += st.panZ;
    camera.lookAt(st.panX, st.y - (st.mode || st.sel >= 0 ? 0 : 0.9), st.panZ);
    // 휴대폰은 장면이 아래로 치우쳐 보이므로 조금 올린다
    const liftT = st.narrow && !selPos ? (!st.mode ? 30 : cam.free ? 10 : 40) : 0;
    st.lift = (st.lift ?? 0) + (liftT - (st.lift ?? 0)) * damp(0.08, dt);
    if (st.lift > 0.5) camera.setViewOffset(stage.clientWidth, stage.clientHeight, 0, st.lift, stage.clientWidth, stage.clientHeight);
    else if (camera.view?.enabled) camera.clearViewOffset();
    scene.fog.near = st.dist - 2.5 + mk * 3.5; scene.fog.far = st.dist + 11 + mk * 8;

    // 카드
    let topY = 0;
    cards.forEach((c, i) => {
      const appear = ease(clamp(st.build - i));
      const k = ease(clamp((st.morphT - i * MORPH_STAGGER) / MORPH_DUR));
      const at = view.at[i], a = c.a0, lift = Math.sin(k * Math.PI);
      const hv = (i === st.hover && !st.dragging) || i === st.sel ? 1 : 0;
      c.hover += (hv - c.hover) * damp(0.16, dt);
      const push = c.hover * (i === st.sel ? 0.55 : 0.3);
      qa.setFromEuler(eu.set(-0.07, a, 0, 'YXZ')); qa.slerp(at.quat, k);
      c.group.quaternion.copy(qa); if (lift > 0.001) c.group.rotateX(-lift * 0.45); // 옮겨 가는 동안만 살짝 젖혀진다
      v3.set(Math.sin(a) * (R + lift * 0.5), c.y0 - (1 - appear), Math.cos(a) * (R + lift * 0.5)).lerp(at.pos, k); v3.y += lift * 0.35;
      // 올린 카드는 앞으로, 서랍에서는 위로 뽑힌다
      fw.set(0, 0, 1).applyQuaternion(qa); if (st.view === DRAWERS) fw.lerp(up, k).normalize();
      c.group.position.copy(v3).addScaledVector(fw, push * (st.view === DRAWERS ? 1 + 0.9 * k : 1));
      const y = v3.y, r = R;
      c.group.scale.setScalar((1 + c.hover * 0.06) * THREE.MathUtils.lerp(st.cardScale, at.scale, k));
      const target = (st.filter < 0 || st.filter === c.p.s ? 1 : 0.1) * appear;
      c.op += (target - c.op) * damp(0.12, dt);
      for (const m of c.mats) { m.opacity = c.op; m.depthWrite = c.op > 0.95; }
      // 각도에 따른 옅은 음영: 정면일수록 밝고, 비스듬할수록 살짝 어둡다.
      c.group.getWorldDirection(nrm); dir.subVectors(camera.position, c.group.position).normalize();
      const shade = 0.84 + 0.16 * Math.abs(nrm.dot(dir));
      c.mats[1].color.setScalar(shade); c.mats[2].color.setScalar(shade * 0.98);
      if (appear > 0.01) topY = Math.max(topY, c.y0);
      // 실
      const ia = i * 6;
      v3.set(Math.sin(a) * (r + push - 0.02), y, Math.cos(a) * (r + push - 0.02));
      tPos[ia] = v3.x; tPos[ia + 1] = v3.y; tPos[ia + 2] = v3.z;
      const pr = 0.14 * pencil.scale.x; tPos[ia + 3] = Math.sin(a) * pr; tPos[ia + 4] = y; tPos[ia + 5] = Math.cos(a) * pr;
      const focus = st.sel >= 0 ? st.sel : st.hover;
      const tie = focus >= 0 ? (cards[focus].p.s === c.p.s ? (i === focus ? 0.75 : 0.4) : 0.02) : (st.filter >= 0 ? (st.filter === c.p.s ? 0.35 : 0) : 0.07);
      c.tie = (c.tie ?? 0.07) + (tie - (c.tie ?? 0.07)) * damp(0.12, dt);
      const al = c.op * c.tie * (1 - k);
      for (const o of [0, 4]) { tCol[i * 8 + o] = taupe.r; tCol[i * 8 + o + 1] = taupe.g; tCol[i * 8 + o + 2] = taupe.b; tCol[i * 8 + o + 3] = al; }
    });
    threadGeo.attributes.position.needsUpdate = true; threadGeo.attributes.color.needsUpdate = true;
    const pk = ease(mk);
    layoutPencil(THREE.MathUtils.lerp(Math.max(topY, 0) + 0.75, view.pencil.top, pk));
    pencil.position.set(view.pencil.x * pk, 0, view.pencil.z * pk);
    const show = clamp(mk * 1.8 - 0.8);
    VIEWS.forEach((v, n) => { if (v) v.deco.forEach((m) => { const o = n === st.view ? show * m.userData.full : 0; m.visible = o > 0.004; m.material.opacity = o; if (m.userData.solid) m.material.depthWrite = o > 0.95; }); });

    // 가루
    if (!reduced) {
      for (let k = 0; k < dust.n; k++) { const j = k * 3 + 1; dust.pos[j] += dt * (0.05 + (k % 7) * 0.012); if (dust.pos[j] > TOP + 2.5) dust.pos[j] = FLOOR; }
      dust.pts.geometry.attributes.position.needsUpdate = true;
      dust.pts.rotation.y += dt * 0.01;
    }

    if (st.nowEl) st.nowEl.style.bottom = `${(TOP ? clamp(st.y / TOP) : 1) * 100}%`;
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
  if (location.search.includes('debug')) window.__spiral = { st, select, setView, TOP, N }; // 스크린샷 확인용

}
