import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { CSS3DObject, CSS3DRenderer } from 'three/addons/renderers/CSS3DRenderer.js';
import type { Terminal } from './terminal';

export function createScene(
  host: HTMLElement,
  terminal: Terminal,
  onProgress: (value: number, label: string) => void = () => {},
): { ready: Promise<void>; dispose: () => void } {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 760px)');
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, compact.matches ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.append(renderer.domElement);
  // Use the same accessible terminal DOM on the glass, rather than a second,
  // non-interactive texture copy. Restore it for normal browsing on disposal.
  const terminalHome = document.createComment('terminal home');
  terminal.host.before(terminalHome);
  const terminalStyle = terminal.host.getAttribute('style');
  const sceneRole = host.getAttribute('role');
  const sceneLabel = host.getAttribute('aria-label');
  host.setAttribute('role', 'group');
  host.setAttribute('aria-label', 'Interactive computer terminal');
  const terminalRenderer = new CSS3DRenderer();
  terminalRenderer.domElement.className = 'computer-terminal-layer';
  host.append(terminalRenderer.domElement);
  const terminalScene = new THREE.Scene();
  const terminalBody = new THREE.Group();
  terminalScene.add(terminalBody);
  terminal.host.classList.add('computer-terminal');
  const terminalScreen = new CSS3DObject(terminal.host);
  terminalScreen.position.set(0, 1.8, 1.58);
  terminalScreen.scale.set(2.94 / 1024, 1.94 / 720, 1);
  terminalBody.add(terminalScreen);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  const target = new THREE.Vector3(0, 0.8, 0.25);
  camera.position.set(6, 4.1, 11);
  scene.add(new THREE.HemisphereLight(0xffead1, 0x25232c, 3));
  const light = new THREE.DirectionalLight(0xfff1d6, 5);
  light.position.set(-4, 8, 6);
  light.castShadow = true;
  light.shadow.mapSize.set(compact.matches ? 512 : 1024, compact.matches ? 512 : 1024);
  light.shadow.camera.left = -6;
  light.shadow.camera.right = 6;
  light.shadow.camera.top = 6;
  light.shadow.camera.bottom = -6;
  scene.add(light);
  const rim = new THREE.DirectionalLight(0x4691cc, 2);
  rim.position.set(5, 3, -3);
  scene.add(rim);
  const body = new THREE.Group();
  body.rotation.y = -0.13;
  scene.add(body);
  const housing = new THREE.MeshStandardMaterial({ color: 0xf0ebdf, roughness: 0.72 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x363641, roughness: 0.8 });
  const keyMat = new THREE.MeshStandardMaterial({ color: 0x363641, roughness: 0.7 });
  const orange = new THREE.MeshStandardMaterial({ color: 0xf66c2d, roughness: 0.65 });
  const materials: THREE.Material[] = [housing, dark, keyMat, orange];
  function box(
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material = housing,
    r = 0.08,
  ) {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    body.add(mesh);
    return mesh;
  }
  // Original cabinet silhouette, bevelled surfaces and a separate sloping keyboard deck.
  box(4.35, 3.35, 2.35, 0, 1.55, -0.1, housing, 0.18);
  box(3.86, 2.83, 0.18, 0, 1.72, 1.12, dark, 0.16);
  box(3.52, 2.48, 0.14, 0, 1.77, 1.23, housing, 0.14);
  box(3.24, 2.22, 0.13, 0, 1.8, 1.32, dark, 0.12);
  box(4.55, 0.4, 3.8, 0, -0.38, 0.7, housing, 0.12);
  const deck = box(4.22, 0.14, 1.78, 0, -0.12, 1.53, dark, 0.08);
  deck.rotation.x = 0.12;
  const keys: THREE.Mesh[] = [];
  const keyMap = new Map<string, THREE.Mesh>();
  const rows = ['1234567890-=', 'qwertyuiop[]', "asdfghjkl;'", 'zxcvbnm,./'];
  rows.forEach((row, r) =>
    Array.from(row).forEach((char, c) => {
      const mesh = box(
        0.275,
        0.16,
        0.29,
        -1.83 + c * 0.325 + r * 0.04,
        0.03 - r * 0.035,
        0.93 + r * 0.35,
        c === 0 && r === 3 ? orange : keyMat,
        0.035,
      );
      mesh.rotation.x = 0.12;
      keys.push(mesh);
      keyMap.set(char, mesh);
      const label = document.createElement('canvas');
      label.width = 64;
      label.height = 64;
      const ctx = label.getContext('2d')!;
      ctx.fillStyle = '#f0ebdf';
      ctx.font = '28px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(char.toUpperCase(), 32, 39);
      const texture = new THREE.CanvasTexture(label);
      const mat = new THREE.MeshBasicMaterial({ map: texture, transparent: true });
      materials.push(mat);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), mat);
      face.rotation.x = -Math.PI / 2 + 0.12;
      face.position.y = 0.085;
      mesh.add(face);
    }),
  );
  const space = box(1.75, 0.15, 0.29, -0.1, -0.115, 2.36, keyMat, 0.035);
  keys.push(space);
  keyMap.set(' ', space);
  const enter = box(0.47, 0.16, 0.63, 1.84, -0.05, 1.84, orange, 0.04);
  keyMap.set('Enter', enter);
  box(4.1, 0.13, 0.2, 0, -0.64, 0.7, dark, 0.03);
  for (let i = 0; i < 9; i++) box(0.025, 0.39, 0.8, 2.18, 1.1, -0.6 + i * 0.15, dark, 0.008);
  // Small invented nameplate; no historic manufacturer logos.
  const label = document.createElement('canvas');
  label.width = 512;
  label.height = 100;
  const lctx = label.getContext('2d')!;
  lctx.fillStyle = '#363641';
  lctx.fillRect(0, 0, 512, 100);
  lctx.fillStyle = '#e7e419';
  lctx.font = 'bold 44px monospace';
  lctx.fillText('bala4256t', 18, 58);
  lctx.font = '15px monospace';
  lctx.fillText('PERSONAL WORKSTATION', 270, 55);
  const labelTexture = new THREE.CanvasTexture(label);
  labelTexture.colorSpace = THREE.SRGBColorSpace;
  const labelMat = new THREE.MeshBasicMaterial({ map: labelTexture });
  materials.push(labelMat);
  const nameplate = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.29), labelMat);
  nameplate.position.set(0, 0.22, 1.13);
  body.add(nameplate);
  const texture = new THREE.CanvasTexture(terminal.canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  const screenMat = new THREE.ShaderMaterial({
    uniforms: {
      map: { value: texture },
      time: { value: 0 },
      motion: { value: reduced.matches ? 0 : 1 },
      power: { value: reduced.matches ? 1 : 0 },
    },
    vertexShader:
      'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: `uniform sampler2D map; uniform float time; uniform float motion; uniform float power; varying vec2 vUv;
    void main(){vec2 uv=vUv;vec2 p=uv*2.-1.;float vignette=1.-.22*dot(p,p);float scan=.94+.06*sin(uv.y*900.);float flicker=1.+motion*.006*sin(time*31.);float aperture=smoothstep(0.,.015,power*.55-abs(uv.y-.5));vec3 col=texture2D(map,uv).rgb;vec3 glow=(texture2D(map,uv+vec2(.0015,0.)).rgb+texture2D(map,uv-vec2(.0015,0.)).rgb)*.07;gl_FragColor=vec4((col+glow)*scan*vignette*flicker*power*aperture,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`,
  });
  materials.push(screenMat);
  const screenGeometry = new THREE.PlaneGeometry(3.02, 2.03, 24, 18);
  const positions = screenGeometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i) / 1.51,
      y = positions.getY(i) / 1.015;
    positions.setZ(i, 0.075 * (1 - x * x - y * y));
  }
  screenGeometry.computeVertexNormals();
  const screen = new THREE.Mesh(screenGeometry, screenMat);
  screen.position.set(0, 1.8, 1.49);
  body.add(screen);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.ShadowMaterial({ opacity: 0.13 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.73;
  ground.receiveShadow = true;
  scene.add(ground);
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let px = 0,
    py = 0;
  const onPointer = (e: PointerEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      (-(e.clientY - rect.top) / rect.height) * 2 + 1,
    );
    px = mouse.x;
    py = mouse.y;
  };
  const onClick = (event: MouseEvent) => {
    // A click or tap can arrive without a preceding pointermove.
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    raycaster.setFromCamera(mouse, camera);
    if (raycaster.intersectObject(screen).length) terminal.focus(true);
  };
  renderer.domElement.addEventListener('pointermove', onPointer);
  renderer.domElement.addEventListener('click', onClick);
  const held = new Map<THREE.Mesh, { until: number; y: number }>();
  terminal.onKey = (key) => {
    const k = keyMap.get(key.toLowerCase()) || keyMap.get(key);
    if (k) {
      const prev = held.get(k);
      held.set(k, { until: performance.now() + 110, y: prev?.y ?? k.position.y });
      k.position.y = (prev?.y ?? k.position.y) - 0.07;
    }
  };
  let needsRender = true;
  const onMotionPreference = () => {
    needsRender = true;
  };
  reduced.addEventListener('change', onMotionPreference);
  const resize = () => {
    const w = host.clientWidth,
      h = host.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, compact.matches ? 1.5 : 2));
    renderer.setSize(w, h);
    terminalRenderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    needsRender = true;
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  let frame = 0,
    lastRevision = -1,
    stopped = false;
  let start: number | null = null;
  let previousTime = performance.now();
  let scrollBlend = 0;
  let previousProgress = -1;
  let shadowPose = 0;
  let visible = true;
  let renderedOnce = false;
  let shadersReady = false;
  let resolveReady!: () => void;
  let rejectReady!: (error: unknown) => void;
  const ready = new Promise<void>((resolve, reject) => {
    resolveReady = resolve;
    rejectReady = reject;
  });
  let lastRender = 0;
  const visibilityObserver = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true;
    needsRender = true;
  });
  visibilityObserver.observe(host);
  const hero = host.closest<HTMLElement>('.hero')!;
  const stage = hero.querySelector<HTMLElement>('.hero-stage')!;
  const heroCopy = hero.querySelector<HTMLElement>('.hero-copy')!;
  const scrollCue = hero.querySelector<HTMLElement>('.scene-scroll-cue')!;
  const caption = hero.querySelector<HTMLElement>('.machine-caption')!;
  function animate(now: number) {
    if (stopped) return;
    frame = requestAnimationFrame(animate);
    if (!shadersReady) return;
    // Deep links may put the stage offscreen; still render its first frame so
    // readiness cannot deadlock while the loader covers the document.
    if ((document.hidden || !visible) && renderedOnce) {
      previousTime = now;
      return;
    }
    if (renderedOnce && document.body.classList.contains('boot-active')) return;
    if (now - lastRender < 1000 / 30) return;
    if (reduced.matches && !needsRender && lastRevision === terminal.revision && held.size === 0)
      return;
    lastRender = now;
    if (document.body.classList.contains('boot-active')) start = null;
    else if (start === null) start = now;
    const t = reduced.matches ? 1 : start === null ? 0 : Math.min(1, (now - start) / 2600);
    const ease = t * t * (3 - 2 * t);
    const dt = Math.min(50, now - previousTime);
    previousTime = now;
    const immersive = !reduced.matches;
    const scrollTarget = immersive
      ? Math.min(
          1,
          Math.max(
            0,
            -hero.getBoundingClientRect().top / Math.max(1, hero.offsetHeight - stage.offsetHeight),
          ),
        )
      : 1;
    scrollBlend = immersive
      ? scrollBlend + (scrollTarget - scrollBlend) * (1 - Math.exp(-dt / 85))
      : 1;
    const pullback = THREE.MathUtils.smoothstep(scrollBlend, 0, 0.78);
    const reveal = THREE.MathUtils.smoothstep(scrollBlend, 0.68, 0.96);
    if (Math.abs(scrollBlend - previousProgress) > 0.0005) {
      hero.style.setProperty('--scene-reveal', String(reveal));
      hero.style.setProperty('--scene-copy-y', `${(1 - reveal) * 35}px`);
      hero.style.setProperty(
        '--scene-cue-opacity',
        String(1 - THREE.MathUtils.smoothstep(scrollBlend, 0.02, 0.18)),
      );
      heroCopy.classList.toggle('is-readable', reveal > 0.02 || !immersive);
      heroCopy.inert = immersive && reveal < 0.5;
      caption.inert = immersive && reveal < 0.5;
      scrollCue.inert = scrollBlend > 0.18;
      previousProgress = scrollBlend;
    }
    body.rotation.y = -pullback * 0.17;
    body.rotation.z = -pullback * 0.018;
    body.position.y = 0;
    if (Math.abs(scrollBlend - shadowPose) > 0.05) {
      renderer.shadowMap.needsUpdate = true;
      shadowPose = scrollBlend;
    }
    // Begin square to the glass, then dolly out and arc around the entire machine.
    const closeDistance = Math.max(
      3.65,
      3.02 / (2 * Math.tan(THREE.MathUtils.degToRad(18)) * camera.aspect * 0.82),
    );
    // Fit the entire cabinet and keyboard across a narrow portrait viewport.
    const wideDistance = compact.matches
      ? Math.max(11.8, 6.8 / (2 * Math.tan(THREE.MathUtils.degToRad(18)) * camera.aspect))
      : 10.9;
    camera.position.set(
      pullback * 4.4 + (reduced.matches ? 0 : px * 0.075 * pullback),
      1.8 + pullback * 1.6 + (reduced.matches ? 0 : py * 0.045 * pullback),
      1.49 + closeDistance + pullback * (wideDistance - 1.49 - closeDistance) + (1 - ease) * 0.24,
    );
    target.set(
      immersive && !compact.matches ? -reveal * 1.65 : 0,
      1.8 - pullback * 0.9,
      1.49 - pullback * 1.24,
    );
    // Restore the startup orbit/dolly, then hand the camera to scroll position.
    // Scrolling can interrupt the intro immediately without fighting the camera.
    const intro = reduced.matches || scrollTarget > 0.01 ? 1 : ease;
    camera.position.set(
      THREE.MathUtils.lerp(-6.2, camera.position.x, intro),
      THREE.MathUtils.lerp(5.2, camera.position.y, intro),
      THREE.MathUtils.lerp(
        compact.matches ? Math.max(14.4, wideDistance * 1.2) : 14.4,
        camera.position.z,
        intro,
      ),
    );
    target.y = THREE.MathUtils.lerp(0.8, target.y, intro);
    target.z = THREE.MathUtils.lerp(0.25, target.z, intro);
    if (!immersive) camera.position.set(4.4, 3.4, Math.max(11.8, wideDistance));
    camera.lookAt(target);
    screenMat.uniforms.time.value = now / 1000;
    screenMat.uniforms.motion.value = reduced.matches ? 0 : 1;
    screenMat.uniforms.power.value = reduced.matches
      ? 1
      : Math.min(1, Math.max(0, (t - 0.12) / 0.38));
    if (lastRevision !== terminal.revision) {
      texture.needsUpdate = true;
      lastRevision = terminal.revision;
    }
    held.forEach((s, k) => {
      if (now >= s.until) {
        k.position.y = s.y;
        held.delete(k);
      }
    });
    try {
      renderer.render(scene, camera);
      terminalBody.position.copy(body.position);
      terminalBody.quaternion.copy(body.quaternion);
      terminalRenderer.domElement.style.opacity = String(screenMat.uniforms.power.value);
      terminalRenderer.render(terminalScene, camera);
    } catch (error) {
      host.dataset.renderState = 'failed';
      stopped = true;
      cancelAnimationFrame(frame);
      rejectReady(error);
      return;
    }
    if (!renderedOnce) {
      host.dataset.renderState = 'ready';
      onProgress(96, 'First 3D frame rendered');
      resolveReady();
    }
    renderedOnce = true;
    needsRender = false;
  }
  host.dataset.renderState = 'compiling';
  onProgress(82, 'Compiling workstation shaders');
  const compilation = renderer
    .compileAsync(scene, camera)
    .then(() => {
      if (stopped) return;
      shadersReady = true;
      onProgress(90, 'Uploading the CRT texture and rendering');
    })
    .catch((error: unknown) => {
      if (stopped) return;
      host.dataset.renderState = 'failed';
      rejectReady(error);
    });
  frame = requestAnimationFrame(animate);
  const dispose = () => {
    stopped = true;
    resolveReady();
    cancelAnimationFrame(frame);
    observer.disconnect();
    visibilityObserver.disconnect();
    reduced.removeEventListener('change', onMotionPreference);
    hero.style.removeProperty('--scene-reveal');
    hero.style.removeProperty('--scene-copy-y');
    hero.style.removeProperty('--scene-cue-opacity');
    heroCopy.inert = false;
    scrollCue.inert = false;
    caption.inert = false;
    heroCopy.classList.remove('is-readable');
    terminal.onKey = undefined;
    terminal.input.blur();
    terminal.host.classList.remove('computer-terminal');
    terminalScreen.removeFromParent();
    if (terminalStyle === null) terminal.host.removeAttribute('style');
    else terminal.host.setAttribute('style', terminalStyle);
    terminalHome.replaceWith(terminal.host);
    // Theme may have changed while the terminal was mounted in the screen.
    terminal.host.style.setProperty('--phosphor', terminal.currentColor);
    terminalRenderer.domElement.remove();
    if (sceneRole === null) host.removeAttribute('role');
    else host.setAttribute('role', sceneRole);
    if (sceneLabel === null) host.removeAttribute('aria-label');
    else host.setAttribute('aria-label', sceneLabel);
    renderer.domElement.removeEventListener('pointermove', onPointer);
    renderer.domElement.removeEventListener('click', onClick);
    renderer.domElement.remove();
    // Shader compilation polls renderer resources asynchronously. An early
    // Skip intro must not free those resources while that work is in flight.
    void compilation.then(() => {
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      const textures = new Set<THREE.Texture>([texture, labelTexture]);
      for (const m of materials) {
        if ('map' in m && m.map instanceof THREE.Texture) textures.add(m.map);
        m.dispose();
      }
      textures.forEach((t) => t.dispose());
      (ground.material as THREE.Material).dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    });
    delete host.dataset.renderState;
  };
  return { ready, dispose };
}
