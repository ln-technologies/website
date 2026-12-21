"use client";

import { useEffect, useRef } from "react";

type Shape = "orb" | "knot";

// A small three.js object for the mini-site preview. three is imported inside
// the effect so it only downloads when a visitor actually picks Orb or Knot.
// Drag sideways to spin it; it pauses off-screen and draws one still frame when
// the visitor prefers reduced motion. Any WebGL failure renders nothing.
export default function ThreeObject({ shape, accent }: { shape: Shape; accent: string }) {
  const host = useRef<HTMLDivElement>(null);
  const accentRef = useRef(accent);
  const applyAccent = useRef<((c: string) => void) | null>(null);

  useEffect(() => {
    accentRef.current = accent;
    applyAccent.current?.(accent);
  }, [accent]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let teardown = () => {};

    void (async () => {
      const THREE = await import("three");
      if (disposed) return;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch {
        return; // no WebGL: leave the slot empty
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setClearColor(0x000000, 0);
      const canvas = renderer.domElement;
      canvas.style.cssText = "width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab";
      el.appendChild(canvas);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
      camera.position.set(0, 0, 5.4);

      const group = new THREE.Group();
      scene.add(group);

      const geometry =
        shape === "orb" ? new THREE.IcosahedronGeometry(1, 5) : new THREE.TorusKnotGeometry(0.75, 0.26, 180, 24);
      const material =
        shape === "orb"
          ? new THREE.MeshPhysicalMaterial({ metalness: 0.3, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15 })
          : new THREE.MeshStandardMaterial({ metalness: 0.45, roughness: 0.3 });
      group.add(new THREE.Mesh(geometry, material));

      // Orb gets a faceted wire shell so it reads as more than a plain ball.
      const shellGeometry = shape === "orb" ? new THREE.IcosahedronGeometry(1.35, 1) : null;
      const shellMaterial = shellGeometry
        ? new THREE.MeshBasicMaterial({ wireframe: true, transparent: true, opacity: 0.35 })
        : null;
      const shell = shellGeometry && shellMaterial ? new THREE.Mesh(shellGeometry, shellMaterial) : null;
      if (shell) group.add(shell);

      scene.add(new THREE.AmbientLight(0xffffff, 0.45));
      const front = new THREE.DirectionalLight(0xffffff, 1.1);
      front.position.set(-2, 2, 4);
      scene.add(front);
      const glow = new THREE.PointLight(0xffffff, 35, 20);
      glow.position.set(2.6, 1.8, 3);
      scene.add(glow);

      const white = new THREE.Color(0xffffff);
      applyAccent.current = (c: string) => {
        const col = new THREE.Color(c);
        material.color.copy(col).lerp(white, 0.45);
        glow.color.copy(col);
        shellMaterial?.color.copy(col);
        renderer.render(scene, camera);
      };

      const resize = () => {
        const w = Math.max(1, el.clientWidth);
        const h = Math.max(1, el.clientHeight);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.render(scene, camera);
      };
      applyAccent.current(accentRef.current);
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Drag to spin: pointer movement adds angular velocity that eases out.
      let spin = 0;
      let lastX: number | null = null;
      const onDown = (e: PointerEvent) => {
        lastX = e.clientX;
        canvas.style.cursor = "grabbing";
      };
      const onMove = (e: PointerEvent) => {
        if (lastX === null) return;
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        group.rotation.y += dx * 0.01;
        spin = dx * 0.002;
        if (reduced) renderer.render(scene, camera);
      };
      const onUp = () => {
        lastX = null;
        canvas.style.cursor = "grab";
      };
      canvas.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);

      let raf = 0;
      const start = performance.now();
      const tick = (now: number) => {
        const t = (now - start) / 1000;
        group.rotation.y += 0.004 + spin;
        spin *= 0.95;
        group.rotation.x = Math.sin(t * 0.6) * 0.25;
        if (shell) shell.rotation.z = t * 0.15;
        renderer.render(scene, camera);
        raf = requestAnimationFrame(tick);
      };
      const io = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(raf);
        if (entry.isIntersecting && !reduced) raf = requestAnimationFrame(tick);
      });
      io.observe(el);
      if (reduced) renderer.render(scene, camera);

      teardown = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        canvas.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        applyAccent.current = null;
        geometry.dispose();
        material.dispose();
        shellGeometry?.dispose();
        shellMaterial?.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        canvas.remove();
      };
    })();

    return () => {
      disposed = true;
      teardown();
    };
  }, [shape]);

  return <div ref={host} className="size-full" />;
}
