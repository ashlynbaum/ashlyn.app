"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";

const COL: Record<string, string> = {
  Head: "#E9C1A6",
  "ear left": "#E3B89C",
  "ear right": "#E3B89C",
  Nose: "#E6BB9F",
  "Eye Left": "#2B1F19",
  "Eye Right": "#2B1F19",
  "eyebrow left": "#5A3A28",
  "eyebrow right": "#5A3A28",
  Left: "#6E4126",
  Right: "#6E4126",
  Bridge: "#6E4126",
  mouth: "#C2575E",
  "hair left": "#6B4430",
  "hair right": "#6B4430",
  body: "#E9C1A6",
  shirt: "#4A36B0",
};

function partName(object: { name?: string } | null) {
  return object?.name ? object.name.replace(/_/g, " ").replace(/\s+\d+$/, "") : "";
}

type AvatarProps = {
  reduce: boolean;
  shouldLoad: boolean;
  paused: boolean;
};

export function Avatar({ reduce, shouldLoad, paused }: AvatarProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fallbackRef = useRef<HTMLImageElement>(null);
  const pausedRef = useRef(paused);
  const resumeLoopRef = useRef<(() => void) | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) resumeLoopRef.current?.();
  }, [paused]);

  useEffect(() => {
    if (reduce || !shouldLoad) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    let frame = 0;
    let running = false;
    let inView = true;
    let renderer: import("three").WebGLRenderer | null = null;

    const start = async () => {
      const [THREE, { GLTFLoader }, { MeshoptDecoder }] = await Promise.all([
        import("three"),
        import("three/examples/jsm/loaders/GLTFLoader.js"),
        import("three/examples/jsm/libs/meshopt_decoder.module.js"),
      ]);
      if (disposed || !canvasRef.current) return;

      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      } catch {
        return;
      }
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      const scene = new THREE.Scene();
      const cam = new THREE.PerspectiveCamera(23.5, 812 / 430, 0.1, 50);
      cam.position.set(0, 0.15, 7);
      cam.lookAt(0, -0.17, 0);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x2a2238, 0.9));
      const key = new THREE.DirectionalLight(0xfff0e0, 1.4);
      key.position.set(-2.5, 3, 4);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xd98cff, 1.6);
      rim.position.set(3.5, 0.6, -2.5);
      scene.add(rim);
      const cursor = new THREE.PointLight(0xfff4ea, 9, 9, 1.6);
      cursor.position.set(0, 0.4, 2.6);
      scene.add(cursor);

      const mouse = { x: 0, y: 0 };
      let rx = 0;
      let ry = 0;
      let head: import("three").Object3D | null = null;

      const canRun = () => !disposed && !!renderer && !pausedRef.current && inView && !document.hidden;

      const tick = () => {
        running = false;
        if (!canRun() || !renderer) return;
        rx += (mouse.y * -0.22 - rx) * 0.08;
        ry += (mouse.x * 0.45 - ry) * 0.08;
        if (head) {
          const posed = head as import("three").Object3D & { userData: { r0?: import("three").Euler } };
          if (!posed.userData.r0) posed.userData.r0 = posed.rotation.clone();
          posed.rotation.x = posed.userData.r0.x + rx;
          posed.rotation.y = posed.userData.r0.y + ry;
        }
        cursor.position.x += (mouse.x * 3.2 - cursor.position.x) * 0.12;
        cursor.position.y += (mouse.y * 2.2 + 0.2 - cursor.position.y) * 0.12;
        renderer.render(scene, cam);
        running = true;
        frame = requestAnimationFrame(tick);
      };

      const ensureRunning = () => {
        if (!running && canRun()) {
          running = true;
          frame = requestAnimationFrame(tick);
        }
      };
      resumeLoopRef.current = ensureRunning;

      const onMove = (event: PointerEvent) => {
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -((event.clientY / window.innerHeight) * 2 - 1);
        ensureRunning();
      };
      window.addEventListener("pointermove", onMove, { passive: true });

      const onVisibility = () => {
        if (document.hidden && running) {
          cancelAnimationFrame(frame);
          running = false;
        } else {
          ensureRunning();
        }
      };
      document.addEventListener("visibilitychange", onVisibility);

      const observer = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? true;
          if (!inView && running) {
            cancelAnimationFrame(frame);
            running = false;
          } else {
            ensureRunning();
          }
        },
        { threshold: 0 },
      );
      observer.observe(canvas);

      new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(
        "/assets/avatar.glb",
        (gltf) => {
          if (disposed) return;
          const root = gltf.scene;
          root.updateMatrixWorld(true);
          root.traverse((object) => {
            if ((object as import("three").Light).isLight) object.visible = false;
            const mesh = object as import("three").Mesh;
            if (mesh.isMesh) {
              const named = COL[partName(mesh)] ? partName(mesh) : partName(mesh.parent);
              const color = COL[named] || "#888888";
              const glossy = /^(Left|Right|Bridge|Eye Left|Eye Right)$/.test(named);
              const material = new THREE.MeshStandardMaterial({
                color: new THREE.Color(color),
                roughness: glossy ? 0.28 : 0.62,
                metalness: 0,
              });
              if (named === "Head") {
                const geometry = mesh.geometry;
                const position = geometry.attributes.position;
                const colors = new Float32Array(position.count * 3);
                const skin = new THREE.Color(color);
                const blush = new THREE.Color("#E8828A");
                const vertex = new THREE.Vector3();
                const mixed = new THREE.Color();
                for (let i = 0; i < position.count; i++) {
                  vertex.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
                  let weight = 0;
                  [-0.44, 0.46].forEach((cx) => {
                    const d2 = (vertex.x - cx) * (vertex.x - cx) + ((vertex.y + 0.27) / 0.75) ** 2;
                    weight = Math.max(weight, Math.exp(-d2 / 0.022) * (vertex.z > 0.3 ? 1 : 0));
                  });
                  mixed.copy(skin).lerp(blush, 0.6 * weight);
                  colors[i * 3] = mixed.r;
                  colors[i * 3 + 1] = mixed.g;
                  colors[i * 3 + 2] = mixed.b;
                }
                geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
                material.vertexColors = true;
                material.color.set("#ffffff");
              }
              mesh.material = material;
            }
            if (partName(object) === "Head" && !(object as import("three").Mesh).isMesh) head = object;
          });
          if (!head) {
            root.traverse((object) => {
              if (!head && partName(object) === "Head") head = object;
            });
          }
          const box = new THREE.Box3().setFromObject(root);
          const size = box.getSize(new THREE.Vector3());
          root.scale.setScalar(3.55 / size.y);
          const fitted = new THREE.Box3().setFromObject(root);
          root.position.y -= fitted.max.y - 1.14;
          root.position.x -= (fitted.max.x + fitted.min.x) / 2;
          scene.add(root);
          renderer?.render(scene, cam);
          if (fallbackRef.current) fallbackRef.current.style.opacity = "0";
          canvas.style.opacity = "1";
          setReady(true);
          ensureRunning();
        },
        undefined,
        () => {},
      );

      const resize = () => {
        if (!renderer) return;
        const width = canvas.clientWidth || 812;
        const height = canvas.clientHeight || 430;
        renderer.setSize(width, height, false);
        cam.aspect = width / height;
        cam.updateProjectionMatrix();
        renderer.render(scene, cam);
      };
      resize();
      window.addEventListener("resize", resize);

      ensureRunning();

      return () => {
        resumeLoopRef.current = null;
        observer.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("resize", resize);
      };
    };

    let cleanup: (() => void) | undefined;
    start().then((fn) => {
      cleanup = fn;
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resumeLoopRef.current = null;
      cleanup?.();
      renderer?.dispose();
    };
  }, [reduce, shouldLoad]);

  const showCanvasLabel = ready && !reduce;

  return (
    <>
      <canvas
        ref={canvasRef}
        role={showCanvasLabel ? "img" : undefined}
        aria-label={showCanvasLabel ? site.ui.avatarCanvas : undefined}
        aria-hidden={showCanvasLabel ? undefined : true}
        style={{ opacity: ready ? 1 : 0 }}
      />
      <img
        ref={fallbackRef}
        className={reduce || paused ? "call-fallback" : "call-fallback avbob"}
        src="/assets/avatar-fallback.png"
        width={1200}
        height={1200}
        decoding="async"
        alt={showCanvasLabel ? "" : site.ui.avatarAlt}
        aria-hidden={showCanvasLabel ? true : undefined}
      />
    </>
  );
}
