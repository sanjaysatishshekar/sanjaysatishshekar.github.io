"use client";

import { useEffect, useRef } from "react";

type Node = { x: number; y: number; vx: number; vy: number };

export default function Constellation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const readPalette = () => {
      const root = document.documentElement;
      const styles = getComputedStyle(root);
      const accent = styles.getPropertyValue("--accent").trim() || "#e4572e";
      const muted = styles.getPropertyValue("--muted").trim() || "#65716b";

      return root.getAttribute("data-theme") === "dark"
        ? { color: accent, lineAlpha: 0.35, pointerAlpha: 0.55, dotAlpha: 1 }
        : { color: muted, lineAlpha: 0.2, pointerAlpha: 0.35, dotAlpha: 0.6 };
    };

    let palette = readPalette();
    const themeObserver = new MutationObserver(() => {
      palette = readPalette();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const devicePixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    let width = 0;
    let height = 0;
    let frame = 0;
    const pointer = { x: -9999, y: -9999 };
    const nodes: Node[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const wasHidden = width === 0 || height === 0;
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * devicePixelRatio));
      canvas.height = Math.max(1, Math.round(height * devicePixelRatio));
      context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);

      if (nodes.length === 0) {
        for (let index = 0; index < 42; index += 1) {
          nodes.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.35,
            vy: (Math.random() - 0.5) * 0.35,
          });
        }
      } else if (wasHidden) {
        for (const node of nodes) {
          node.x = Math.random() * width;
          node.y = Math.random() * height;
        }
      } else {
        for (const node of nodes) {
          node.x = Math.min(Math.max(node.x, 0), width);
          node.y = Math.min(Math.max(node.y, 0), height);
        }
      }
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);

      for (const node of nodes) {
        node.x += node.vx;
        node.y += node.vy;
        if (node.x < 0 || node.x > width) node.vx *= -1;
        if (node.y < 0 || node.y > height) node.vy *= -1;
      }

      for (let i = 0; i < nodes.length; i += 1) {
        for (let j = i + 1; j < nodes.length; j += 1) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const distance = Math.hypot(dx, dy);

          if (distance < 130) {
            context.globalAlpha = (1 - distance / 130) * palette.lineAlpha;
            context.strokeStyle = palette.color;
            context.beginPath();
            context.moveTo(nodes[i].x, nodes[i].y);
            context.lineTo(nodes[j].x, nodes[j].y);
            context.stroke();
          }
        }

        const pointerDistance = Math.hypot(
          nodes[i].x - pointer.x,
          nodes[i].y - pointer.y
        );
        if (pointerDistance < 180) {
          context.globalAlpha = (1 - pointerDistance / 180) * palette.pointerAlpha;
          context.strokeStyle = palette.color;
          context.beginPath();
          context.moveTo(nodes[i].x, nodes[i].y);
          context.lineTo(pointer.x, pointer.y);
          context.stroke();
        }
      }

      context.globalAlpha = palette.dotAlpha;
      context.fillStyle = palette.color;
      for (const node of nodes) {
        context.beginPath();
        context.arc(node.x, node.y, 1.6, 0, Math.PI * 2);
        context.fill();
      }

      if (!reducedMotion) frame = window.requestAnimationFrame(draw);
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    };
    const onPointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    resize();
    draw();
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("resize", resize);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    return () => {
      window.cancelAnimationFrame(frame);
      themeObserver.disconnect();
      resizeObserver.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="intro__constellation" aria-hidden="true" />;
}
