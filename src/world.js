import * as THREE from 'three';
import gsap from 'gsap';
import { buildHouse, SLAB } from './house.js';

// Encuadres de cámara: posición + punto al que mira.
const SHOTS = {
  exterior: { pos: [15, 12, 30], target: [2, 1.4, 1.5] },
  reconstruccion: { pos: [17, 13, 21], target: [2, 0.5, 0.5] },
  piso: { pos: [4, 19, 15], target: [2, 0, 0] },
  paredes: { pos: [18, 13, 20], target: [2, 1, 0] },
  techo: { pos: [14, 10, 26], target: [2, 1.8, 1] },
  ninos: { pos: [-3, 12, 5], target: [-3, 0.5, -1.8] },
  mujeres: { pos: [3, 12, 5], target: [3, 0.5, -1.8] },
  mayores: { pos: [0.5, 11, 11], target: [0.5, 0.5, 2] },
  avance: { pos: [-2, 17, 19], target: [1, 0, 1] },
};

// Estado de la casa por etapa del recorrido (reconstrucción del comedor).
const HOUSE_STATE = {
  complete: { slab: 1, tiles: 1, debris: 0, obra: 0, walls: 1, front: 1, roof: 1, furniture: 1 },
  danado: { slab: 1, tiles: 0, debris: 1, obra: 1, walls: 0.42, front: 0.42, roof: 0, furniture: 0 },
  piso: { slab: 1, tiles: 1, debris: 0, obra: 1, walls: 0, front: 0, roof: 0, furniture: 0 },
  paredes: { slab: 1, tiles: 1, debris: 0, obra: 1, walls: 1, front: 1, roof: 0, furniture: 0 },
  techo: { slab: 1, tiles: 1, debris: 0, obra: 1, walls: 1, front: 1, roof: 1, furniture: 0 },
  interior: { slab: 1, tiles: 1, debris: 0, obra: 0, walls: 1, front: 0.12, roof: 0, furniture: 1 },
};

const TOUR_STEP_STATE = {
  reconstruccion: 'danado',
  piso: 'piso',
  paredes: 'paredes',
  techo: 'techo',
  ninos: 'interior',
  mujeres: 'interior',
  mayores: 'interior',
  avance: 'interior',
};

export function createWorld(canvas, { signText }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = false; // sin sombras: más liviano para HubSpot/móvil
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xf6c49a, 42, 95); // bruma de atardecer

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
  const target = new THREE.Vector3(2, 1.5, 0);
  camera.position.set(20, 12, 24);

  scene.add(new THREE.HemisphereLight(0xffe0c2, 0x5f7f4a, 1.35));
  const sun = new THREE.DirectionalLight(0xffc690, 2.4); // sol bajo y cálido
  sun.position.set(-16, 14, 14);
  sun.target.position.set(2, 0, 0);
  sun.castShadow = false;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 70 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);

  const house = buildHouse({ signText });
  scene.add(house.root);
  const G = house.groups;
  const animated = [];
  house.root.traverse((o) => o.userData.arm && animated.push(o));
  const walkersPath = [];
  house.root.traverse((o) => {
    if (!o.userData.path) return;
    const p = o.userData.path;
    o.userData.segs = p.slice(1).map(([x, z], i) => Math.hypot(x - p[i][0], z - p[i][1]));
    o.userData.L = o.userData.segs.reduce((a, b) => a + b, 0);
    walkersPath.push(o);
  });

  // ---- Estado de cámara ----
  const view = { orbit: true, orbitAngle: 0.6, shiftX: 0.2, shiftY: 0, parallaxX: 0, parallaxY: 0 };
  const pointer = { x: 0, y: 0 };
  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  });

  function isPortrait() {
    return window.innerWidth / window.innerHeight < 1;
  }

  // En pantallas verticales alejamos la cámara para que quepa la casa.
  function framed(shot) {
    const t = new THREE.Vector3(...shot.target);
    const p = new THREE.Vector3(...shot.pos);
    const aspect = window.innerWidth / window.innerHeight;
    if (aspect < 1.2) {
      const k = 1 + (1.2 - aspect) * 1.25;
      p.sub(t).multiplyScalar(k).add(t);
    }
    return { p, t };
  }

  function moveTo(name, duration = 1.8) {
    view.orbit = false;
    const { p, t } = framed(SHOTS[name]);
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(target);
    gsap.to(camera.position, { x: p.x, y: p.y, z: p.z, duration, ease: 'power2.inOut' });
    gsap.to(target, { x: t.x, y: t.y, z: t.z, duration, ease: 'power2.inOut' });
  }

  function setShift(x, y, duration = 1.4) {
    gsap.to(view, { shiftX: x, shiftY: y, duration, ease: 'power2.inOut' });
  }

  // ---- Estado de la casa ----
  const fade = (group, v, d) => {
    const mats = group.userData.fadeMats || [];
    const max = group.userData.maxOpacity || [];
    if (v > 0) group.visible = true;
    mats.forEach((m, i) => gsap.to(m, { opacity: v * (max[i] ?? 1), duration: d }));
    if (v === 0) gsap.delayedCall(d, () => { if (mats.every((m) => m.opacity < 0.01)) group.visible = false; });
  };
  const scaleY = (group, v, d, delay = 0) => {
    if (v > 0.01) group.visible = true;
    gsap.to(group.scale, {
      y: Math.max(v, 0.001),
      duration: d,
      delay,
      ease: v > group.scale.y ? 'back.out(1.2)' : 'power2.in',
      onComplete: () => { if (v <= 0.01) group.visible = false; },
    });
  };
  let furnitureOn = true;
  function setFurniture(on, d) {
    if (on === furnitureOn) return;
    furnitureOn = on;
    const kids = G.furniture.children;
    gsap.killTweensOf(kids.map((k) => k.scale));
    if (on) {
      G.furniture.visible = true;
      kids.forEach((k, i) => {
        const s = k.userData.s || 1;
        k.scale.setScalar(0.001);
        gsap.to(k.scale, { x: s, y: s, z: s, duration: 0.5, ease: 'back.out(2)', delay: d * 0.4 + i * 0.03 });
      });
    } else {
      gsap.to(kids.map((k) => k.scale), { x: 0.001, y: 0.001, z: 0.001, duration: 0.3, stagger: 0.004, onComplete: () => { if (!furnitureOn) G.furniture.visible = false; } });
    }
  }
  let roofOn = true;
  function setRoof(on, d) {
    if (on === roofOn) return;
    roofOn = on;
    gsap.killTweensOf(G.roof.position);
    if (on) {
      G.roof.visible = true;
      gsap.to(G.roof.position, { y: 0, duration: d, ease: 'power2.out' });
      fade(G.roof, 1, d * 0.8);
    } else {
      gsap.to(G.roof.position, { y: 7, duration: d, ease: 'power2.in' });
      fade(G.roof, 0, d);
    }
  }

  // Baldosas: aparecen una a una desde la puerta hacia el fondo
  let tilesOn = true;
  function setTiles(on) {
    if (on === tilesOn) return;
    tilesOn = on;
    const kids = G.tiles.children;
    gsap.killTweensOf(kids.map((k) => k.scale));
    if (on) {
      G.tiles.visible = true;
      const order = [...kids].sort((a, b) => b.position.z - a.position.z + (a.position.x - b.position.x) * 0.15);
      order.forEach((k, i) => {
        k.scale.setScalar(0.001);
        gsap.to(k.scale, { x: 1, y: 1, z: 1, duration: 0.35, ease: 'back.out(2.5)', delay: 0.6 + i * 0.018 });
      });
    } else {
      gsap.to(kids.map((k) => k.scale), { x: 0.001, y: 0.001, z: 0.001, duration: 0.3, onComplete: () => { if (!tilesOn) G.tiles.visible = false; } });
    }
  }
  // Muros: se levantan uno tras otro
  function setWalls(v, d) {
    const kids = G.walls.children;
    const rising = v > kids[0].scale.y + 0.01;
    G.walls.visible = true;
    kids.forEach((k, i) => {
      gsap.killTweensOf(k.scale);
      gsap.to(k.scale, {
        y: Math.max(v, 0.001),
        duration: rising ? d * 1.4 : d * 0.6,
        delay: rising ? 0.3 + i * 0.3 : 0,
        ease: rising ? 'power2.out' : 'power2.in',
        onComplete: () => { if (v <= 0.01 && i === kids.length - 1) G.walls.visible = false; },
      });
    });
    return rising ? 0.3 + kids.length * 0.3 : 0;
  }
  const pop = (group, on, d) => {
    gsap.killTweensOf(group.scale);
    if (on) group.visible = true;
    gsap.to(group.scale, {
      x: on ? 1 : 0.001, y: on ? 1 : 0.001, z: on ? 1 : 0.001,
      duration: d, ease: on ? 'back.out(1.6)' : 'power2.in',
      onComplete: () => { if (!on) group.visible = false; },
    });
  };

  function setHouse(stateName, d = 1.1) {
    const s = HOUSE_STATE[stateName];
    scaleY(G.slab, s.slab, d * 0.7);
    setTiles(!!s.tiles);
    pop(G.debris, !!s.debris, d * 0.6);
    pop(G.obra, !!s.obra, d * 0.7);
    const wallsDone = setWalls(s.walls, d);
    const frontRising = s.front > G.frontWalls.scale.y;
    scaleY(G.frontWalls, s.front, frontRising ? d * 1.4 : d, frontRising ? wallsDone : 0);
    setRoof(!!s.roof, d);
    setFurniture(!!s.furniture, d);
    scaleY(G.garageDoor, s.front === 1 ? 1 : 0, d * 0.8, s.front === 1 ? wallsDone + 0.3 : 0);
  }

  function highlightRoom(id) {
    const hl = G.highlight;
    const r = house.rooms[id];
    gsap.killTweensOf(hl.material);
    if (!r) {
      gsap.to(hl.material, { opacity: 0, duration: 0.4 });
      return;
    }
    hl.scale.set(r.x[1] - r.x[0] - 0.3, r.z[1] - r.z[0] - 0.3, 1);
    hl.position.x = (r.x[0] + r.x[1]) / 2;
    hl.position.z = (r.z[0] + r.z[1]) / 2;
    hl.material.opacity = 0;
    gsap.to(hl.material, { opacity: 0.35, duration: 0.8, delay: 1, yoyo: true, repeat: 3, ease: 'sine.inOut' });
  }

  // ---- Ladrillos ----
  function setBricks(count, goal, animateLast = false) {
    const items = G.bricks.userData.items;
    const shown = Math.max(1, Math.min(items.length, Math.round((count / goal) * items.length)));
    items.forEach((b, i) => (b.visible = i < shown));
    if (animateLast) {
      const b = items[shown - 1];
      b.position.y = b.userData.baseY + 6;
      gsap.to(b.position, { y: b.userData.baseY, duration: 0.9, ease: 'bounce.out', delay: 0.3 });
    }
  }

  // ---- Hotspots proyectados ----
  const projected = [];
  function track(el, worldPos) {
    projected.push({ el, worldPos });
  }

  // ---- API de alto nivel ----
  function intro() {
    setHouse('complete');
    view.orbit = true;
    setShift(isPortrait() ? 0 : 0.2, isPortrait() ? -0.18 : 0);
  }
  function exterior() {
    setHouse('complete');
    setShift(isPortrait() ? 0 : -0.14, isPortrait() ? 0.2 : 0);
    moveTo('exterior');
  }
  function tourStep(id) {
    setHouse(TOUR_STEP_STATE[id] || 'interior');
    setShift(isPortrait() ? 0 : -0.13, isPortrait() ? 0.16 : 0);
    moveTo(id, 2);
    highlightRoom(id);
  }

  // ---- Bucle ----
  const clock = new THREE.Clock();
  const tmp = new THREE.Vector3();
  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    const w = window.innerWidth;
    const h = window.innerHeight;

    if (view.orbit) {
      view.orbitAngle += dt * 0.12;
      const r = isPortrait() ? 40 : 28;
      camera.position.set(2 + Math.sin(view.orbitAngle) * r, isPortrait() ? 16 : 12, Math.cos(view.orbitAngle) * r);
      target.set(2, 1.4, 0);
    }
    view.parallaxX += (pointer.x - view.parallaxX) * 0.04;
    view.parallaxY += (pointer.y - view.parallaxY) * 0.04;
    camera.lookAt(target);
    camera.rotateY(-view.parallaxX * 0.015);
    camera.rotateX(-view.parallaxY * 0.01);

    camera.setViewOffset(w, h, -view.shiftX * w, -view.shiftY * h, w, h);

    // platoneras caminando y potrillo en el río
    (G.env.userData.walkers || []).forEach((p) => {
      p.position.x += p.userData.walk * dt;
      if (p.position.x > 30) p.position.x = -26;
      if (p.position.x < -26) p.position.x = 30;
      p.position.y = 0.06 + Math.abs(Math.sin(t * 6 + p.userData.bob)) * 0.04;
    });
    const boat = G.env.userData.boat;
    if (boat) {
      boat.position.x = -6 + Math.sin(t * 0.08) * 14;
      boat.position.y = 0.05 + Math.sin(t * 1.4) * 0.03;
      boat.rotation.z = Math.sin(t * 1.1) * 0.03;
    }
    // brazos: comer (cuchara del plato a la boca) y martillar
    for (const p of animated) {
      const a = p.userData.arm;
      const ph = t * (p.userData.armMode === 'hammer' ? 5 : 2.2) + p.userData.bob;
      if (p.userData.armMode === 'eat') a.rotation.x = -1.2 - Math.pow(0.5 + 0.5 * Math.sin(ph), 2) * 1.4;
      else if (p.userData.armMode === 'hammer') a.rotation.x = -0.9 - Math.max(0, Math.sin(ph)) * 1.3;
    }
    // personas que caminan por una ruta (ida, pausa, vuelta, pausa)
    for (const w of walkersPath) {
      const { path, speed, segs, L } = w.userData;
      const pause = 1.2;
      const cycle = 2 * L + 2 * pause;
      let u = (t * speed) % cycle;
      let d, dir;
      if (u < pause) (d = 0), (dir = 0);
      else if ((u -= pause) < L) (d = u), (dir = 1);
      else if ((u -= L) < pause) (d = L), (dir = 0);
      else (d = L - (u - pause)), (dir = -1);
      let i = 0;
      while (i < segs.length - 1 && d > segs[i]) d -= segs[i++];
      const [ax, az] = path[i];
      const [bx, bz] = path[i + 1];
      const k = Math.min(1, d / segs[i]);
      w.position.x = ax + (bx - ax) * k;
      w.position.z = az + (bz - az) * k;
      w.position.y = 0.3 + (dir ? Math.abs(Math.sin(t * 4)) * 0.025 : 0);
      if (dir) w.rotation.y = Math.atan2((bx - ax) * dir, (bz - az) * dir);
    }
    // obreros cargando ladrillos de un lado a otro
    if (G.obra.visible) {
      (G.obra.userData.carriers || []).forEach((c) => {
        const [x0, x1] = c.userData.walkX;
        const k = 0.5 - 0.5 * Math.cos(t * 0.5 + c.userData.bob);
        c.position.x = x0 + (x1 - x0) * k;
        c.rotation.y = Math.sin(t * 0.5 + c.userData.bob) > 0 ? Math.PI / 2 : -Math.PI / 2;
        c.position.y = Math.abs(Math.sin(t * 6 + c.userData.bob)) * 0.04;
      });
    }

    renderer.render(scene, camera);

    for (const { el, worldPos } of projected) {
      tmp.copy(worldPos).project(camera);
      const x = (tmp.x * 0.5 + 0.5) * w;
      const y = (-tmp.y * 0.5 + 0.5) * h;
      el.style.transform = `translate(${x}px, ${y}px)`;
      el.style.visibility = tmp.z > 1 ? 'hidden' : '';
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  return { intro, exterior, tourStep, setBricks, track, anchors: house.anchors };
}
