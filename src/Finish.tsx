import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import type { T } from "./catalog";

export default function Finish({ t, title }: { t: T; title: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const [notice, set] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => set(false), 3600);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (reduced) return;
    const canvas = ref.current!,
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    let width = 0,
      height = 0,
      frame = 0,
      last = 0,
      next = 0,
      side = 1;
    const sparks: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      color: string;
    }[] = [];
    function resize() {
      width = innerWidth;
      height = innerHeight;
      const d = Math.min(2, devicePixelRatio);
      canvas.width = width * d;
      canvas.height = height * d;
      ctx!.setTransform(d, 0, 0, d, 0, 0);
    }
    resize();
    function draw(now: number) {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      next -= dt;
      ctx!.clearRect(0, 0, width, height);
      if (next <= 0) {
        side = 1 - side;
        next = 1.15 + Math.random() * 1.25;
        const x = width * (side ? 0.87 : 0.13),
          y = height * (0.18 + Math.random() * 0.54),
          radius = Math.min(125, width * 0.16);
        const color = ["#c19aff", "#5be1ff", "#64efbd", "#ffd079"][
          Math.floor(Math.random() * 4)
        ];
        for (let i = 0; i < 32; i++) {
          const a = (i * Math.PI) / 16,
            v = radius * (0.75 + Math.random() * 0.8);
          sparks.push({
            x,
            y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            life: 1,
            color: i % 5 ? color : "#fff",
          });
        }
      }
      ctx!.lineCap = "round";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life -= dt * 0.72;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        s.vx *= Math.exp(-1.7 * dt);
        s.vy = s.vy * Math.exp(-1.7 * dt) + 78 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        ctx!.globalAlpha = 0.75 * s.life;
        ctx!.strokeStyle = s.color;
        ctx!.lineWidth = 1.8;
        ctx!.beginPath();
        ctx!.moveTo(s.x, s.y);
        ctx!.lineTo(s.x - s.vx * 0.085, s.y - s.vy * 0.085);
        ctx!.stroke();
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [reduced]);
  return (
    <>
      {!reduced && <canvas aria-hidden className="fireworks" ref={ref} />}
      {notice && (
        <div role="status" className="wellDone">
          {t(
            "Поздравляем! Вы разобрались в теме",
            "Congratulations! You completed",
          )}{" "}
          {t("«"+title+"»", title)}
        </div>
      )}
    </>
  );
}

