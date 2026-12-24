// Extracted from the design prototype: self-hosted three.js avatar on the laptop screen.
// Loads /assets/avatar.glb into <canvas data-av3d="...">, recolors parts, bakes cheek blush,
// adds key + violet rim + cursor point light, and turns the head toward the pointer.

const startAv3d = () => {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cvs = Array.from(document.querySelectorAll('canvas[data-av3d]:not([data-init])'));
  if (!cvs.length) return;
  cvs.forEach((c) => c.setAttribute('data-init', '1'));
  const V = '0.170.0';
  Promise.all([import('https://cdn.jsdelivr.net/npm/three@' + V + '/+esm'), import('https://cdn.jsdelivr.net/npm/three@' + V + '/examples/jsm/loaders/GLTFLoader.js/+esm')]).then(([THREE, G]) => {
    const COL = { 'Head': '#E9C1A6', 'ear left': '#E3B89C', 'ear right': '#E3B89C', 'Nose': '#E6BB9F', 'Eye Left': '#2B1F19', 'Eye Right': '#2B1F19', 'eyebrow left': '#5A3A28', 'eyebrow right': '#5A3A28', 'Left': '#6E4126', 'Right': '#6E4126', 'Bridge': '#6E4126', 'mouth': '#C2575E', 'hair left': '#6B4430', 'hair right': '#6B4430', 'body': '#E9C1A6', 'shirt': '#4A36B0' };
    const mouse = { x: 0, y: 0 };
    window.addEventListener('pointermove', (e) => { mouse.x = (e.clientX / window.innerWidth) * 2 - 1; mouse.y = -((e.clientY / window.innerHeight) * 2 - 1); }, { passive: true });
    cvs.forEach((canvas) => {
      const fb = canvas.parentElement && canvas.parentElement.querySelector('[data-av3d-fallback]');
      let renderer;
      try { renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true }); } catch (e) { return; }
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const scene = new THREE.Scene();
      const cam = new THREE.PerspectiveCamera(23.5, 812 / 430, 0.1, 50);
      cam.position.set(0, 0.15, 7); cam.lookAt(0, -0.17, 0);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x2a2238, 0.9));
      const key = new THREE.DirectionalLight(0xfff0e0, 1.4); key.position.set(-2.5, 3, 4); scene.add(key);
      const rim = new THREE.DirectionalLight(0xd98cff, 1.6); rim.position.set(3.5, 0.6, -2.5); scene.add(rim);
      const cursor = new THREE.PointLight(0xfff4ea, 9, 9, 1.6); cursor.position.set(0, 0.4, 2.6); scene.add(cursor);
      let head = null;
      new G.GLTFLoader().load(canvas.getAttribute('data-av3d'), (gltf) => {
        const root = gltf.scene;
        root.updateMatrixWorld(true);
        const nm = (o) => (o && o.name ? o.name.replace(/_/g, ' ').replace(/\s+\d+$/, '') : '');
        root.traverse((o) => {
          if (o.isLight) o.visible = false;
          if (o.isMesh) {
            const n = COL[nm(o)] ? nm(o) : nm(o.parent);
            const c = COL[n] || '#888888';
            const glossy = /^(Left|Right|Bridge|Eye Left|Eye Right)$/.test(n);
            const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: glossy ? 0.28 : 0.62, metalness: 0 });
            if (n === 'Head') {
              const pos = o.geometry.attributes.position; const cols = new Float32Array(pos.count * 3);
              const skin = new THREE.Color(c), blush = new THREE.Color('#E8828A'), v = new THREE.Vector3(), tmp = new THREE.Color();
              for (let i = 0; i < pos.count; i++) {
                v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
                let w = 0; [-0.44, 0.46].forEach((cx) => { const d2 = (v.x - cx) * (v.x - cx) + Math.pow((v.y + 0.27) / 0.75, 2); w = Math.max(w, Math.exp(-d2 / 0.022) * (v.z > 0.3 ? 1 : 0)); });
                tmp.copy(skin).lerp(blush, 0.6 * w); cols[i * 3] = tmp.r; cols[i * 3 + 1] = tmp.g; cols[i * 3 + 2] = tmp.b;
              }
              o.geometry.setAttribute('color', new THREE.BufferAttribute(cols, 3));
              mat.vertexColors = true; mat.color.set('#ffffff');
            }
            o.material = mat;
          }
          if (nm(o) === 'Head' && !o.isMesh) head = o;
        });
        if (!head) root.traverse((o) => { if (!head && nm(o) === 'Head') head = o; });
        const box = new THREE.Box3().setFromObject(root); const size = box.getSize(new THREE.Vector3()); const sc = 3.55 / size.y; root.scale.setScalar(sc);
        const b2 = new THREE.Box3().setFromObject(root); root.position.y -= b2.max.y - 1.14; root.position.x -= (b2.max.x + b2.min.x) / 2;
        scene.add(root);
        if (fb) fb.style.opacity = '0'; canvas.style.opacity = '1';
      }, undefined, () => {});
      const resize = () => { const w = canvas.clientWidth || 812, h = canvas.clientHeight || 430; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
      resize(); window.addEventListener('resize', resize);
      const base = head ? head.rotation.clone() : null; let rx = 0, ry = 0;
      const tick = () => {
        if (!canvas.isConnected) return;
        rx += (mouse.y * -0.22 - rx) * 0.08; ry += (mouse.x * 0.45 - ry) * 0.08;
        if (head) { if (!head.userData.r0) head.userData.r0 = head.rotation.clone(); head.rotation.x = head.userData.r0.x + rx; head.rotation.y = head.userData.r0.y + ry; }
        cursor.position.x += (mouse.x * 3.2 - cursor.position.x) * 0.12; cursor.position.y += (mouse.y * 2.2 + 0.2 - cursor.position.y) * 0.12;
        renderer.render(scene, cam); requestAnimationFrame(tick);
      };
      tick();
    });
  }).catch(() => {});
}
