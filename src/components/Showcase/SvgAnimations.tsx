import { useEffect, useRef } from "react";
import {
  animate,
  stagger,
  createTimeline,
  createScope,
  svg,
} from "animejs";

/* ------------------------------------------------------------------ */
/*  1. Hero 标题：SVG 路径绘制 + 文字入场                              */
/* ------------------------------------------------------------------ */
export function HeroDraw() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!root.current) return;
    const scope = createScope({ root: root.current }).add(() => {
      // 标题文字逐字入场
      animate(".hero-char", {
        opacity: [0, 1],
        translateY: [40, 0],
        rotate: [-8, 0],
        duration: 700,
        delay: stagger(60, { start: 300 }),
        ease: "outExpo",
      });

      // 装饰路径绘制
      const draw = svg.createDrawable(".hero-line");
      animate(draw, {
        draw: ["0 0", "0 1", "1 1"],
        duration: 2400,
        ease: "inOutQuad",
        delay: 200,
      });

      // 中心圆点呼吸
      animate(".hero-dot", {
        scale: [1, 1.35, 1],
        duration: 2200,
        loop: true,
        ease: "inOutSine",
      });
    });
    return () => scope.revert();
  }, []);

  const title = "SVG MOTION";

  return (
    <div ref={root} className="relative flex flex-col items-center">
      <svg
        viewBox="0 0 600 200"
        className="w-full max-w-2xl"
        fill="none"
        stroke="currentColor"
      >
        {/* 中心装饰图形 */}
        <g className="text-ember-500">
          <path
            className="hero-line"
            d="M300 30 L370 100 L300 170 L230 100 Z"
            strokeWidth="2"
          />
          <path
            className="hero-line"
            d="M300 60 L345 100 L300 140 L255 100 Z"
            strokeWidth="1.5"
            opacity="0.7"
          />
          <circle className="hero-dot" cx="300" cy="100" r="6" fill="currentColor" stroke="none" />
        </g>
        {/* 顶部装饰线 */}
        <path
          className="hero-line text-mint-500"
          d="M40 30 H560"
          strokeWidth="1"
          opacity="0.5"
        />
        <path
          className="hero-line text-sun-500"
          d="M40 170 H560"
          strokeWidth="1"
          opacity="0.5"
        />
      </svg>

      <h1 className="mt-4 font-pixel text-3xl md:text-5xl tracking-widest text-ink-100 text-glow-ember">
        {title.split("").map((c, i) => (
          <span key={i} className="hero-char inline-block opacity-0">
            {c === " " ? "\u00A0" : c}
          </span>
        ))}
      </h1>

      <p className="hero-char mt-4 font-mono text-xs md:text-sm text-ink-300 opacity-0">
        Powered by Anime.js · GitHub 68.7k ★
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  2. 卡片：线条绘制插画                                              */
/* ------------------------------------------------------------------ */
export function LineDrawCard() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!root.current) return;
    const scope = createScope({ root: root.current }).add(() => {
      const draw = svg.createDrawable(".ld-path");
      const tl = createTimeline({
        defaults: { ease: "inOutQuad", duration: 1800 },
      });
      tl.add(draw, { draw: ["0 0", "1 1"], delay: stagger(120) }).add(
        ".ld-fill",
        { opacity: [0, 1], duration: 600 },
        "-=400"
      );
    });
    return () => scope.revert();
  }, []);

  return (
    <svg viewBox="0 0 200 200" className="w-full h-full" fill="none">
      <g className="text-ember-500">
        <path className="ld-path" d="M40 140 Q100 60 160 140" strokeWidth="2.5" />
        <path className="ld-path" d="M60 140 Q100 100 140 140" strokeWidth="2" />
        <circle className="ld-path" cx="100" cy="80" r="22" strokeWidth="2" />
        <circle className="ld-fill" cx="100" cy="80" r="18" fill="currentColor" stroke="none" opacity="0" />
        <path className="ld-path" d="M30 160 H170" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  3. 卡片：沿 SVG 路径运动                                          */
/* ------------------------------------------------------------------ */
export function MotionPathCard() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!root.current) return;
    const scope = createScope({ root: root.current }).add(() => {
      const draw = svg.createDrawable(".mp-path");
      animate(draw, {
        draw: ["0 0", "1 1"],
        duration: 1600,
        ease: "inOutQuad",
      });

      // 沿 path 运动
      animate(".mp-dot", {
        ...svg.createMotionPath(".mp-track"),
        duration: 3000,
        loop: true,
        ease: "inOutSine",
      });
    });
    return () => scope.revert();
  }, []);

  return (
    <svg viewBox="0 0 200 200" className="w-full h-full" fill="none">
      <path
        className="mp-path mp-track text-mint-500"
        d="M30 100 C 60 30, 140 170, 170 100"
        strokeWidth="2"
      />
      <circle
        className="mp-dot text-ember-500"
        r="6"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  4. 卡片：形状变形（Path Morph）                                  */
/* ------------------------------------------------------------------ */
export function MorphCard() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!root.current) return;
    const scope = createScope({ root: root.current }).add(() => {
      animate(".morph-path", {
        d: svg.morphTo("#morph-target"),
        duration: 1800,
        loop: true,
        alternate: true,
        ease: "inOutQuad",
      });
    });
    return () => scope.revert();
  }, []);

  return (
    <svg viewBox="0 0 200 200" className="w-full h-full">
      <path
        id="morph-target"
        d="M100 30 C140 30 170 60 170 100 C170 140 140 170 100 170 C60 170 30 140 30 100 C30 60 60 30 100 30 Z"
        fill="none"
        stroke="none"
        style={{ visibility: "hidden" }}
      />
      <path
        className="morph-path"
        d="M100 30 L160 100 L100 170 L40 100 Z"
        fill="rgba(255,210,63,0.25)"
        stroke="#ffd23f"
        strokeWidth="2"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  5. 卡片：旋转齿轮（多元素联动）                                   */
/* ------------------------------------------------------------------ */
export function GearsCard() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!root.current) return;
    const scope = createScope({ root: root.current }).add(() => {
      animate(".gear-a", {
        rotate: 360,
        duration: 4000,
        loop: true,
        ease: "linear",
        transformOrigin: "50% 50%",
      });
      animate(".gear-b", {
        rotate: -360,
        duration: 6000,
        loop: true,
        ease: "linear",
        transformOrigin: "50% 50%",
      });
      animate(".gear-c", {
        rotate: 360,
        duration: 3000,
        loop: true,
        ease: "linear",
        transformOrigin: "50% 50%",
      });
    });
    return () => scope.revert();
  }, []);

  const Gear = ({ cls, r }: { cls: string; r: number }) => {
    const teeth = 12;
    const path = Array.from({ length: teeth }).map((_, i) => {
      const a = (i / teeth) * Math.PI * 2;
      const ri = r * 0.75;
      const x1 = 100 + Math.cos(a) * ri;
      const y1 = 100 + Math.sin(a) * ri;
      const x2 = 100 + Math.cos(a + 0.2) * r;
      const y2 = 100 + Math.sin(a + 0.2) * r;
      const x3 = 100 + Math.cos(a + Math.PI / teeth) * r;
      const y3 = 100 + Math.sin(a + Math.PI / teeth) * r;
      const x4 = 100 + Math.cos(a + Math.PI / teeth) * ri;
      const y4 = 100 + Math.sin(a + Math.PI / teeth) * ri;
      return `M${x1} ${y1} L${x2} ${y2} L${x3} ${y3} L${x4} ${y4} Z`;
    }).join(" ");
    return (
      <g className={cls}>
        <path d={path} fill="currentColor" opacity="0.6" />
        <circle cx="100" cy="100" r={r * 0.5} fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="100" cy="100" r="4" fill="currentColor" />
      </g>
    );
  };

  return (
    <svg viewBox="0 0 200 200" className="w-full h-full">
      <g className="text-ember-500">
        <g transform="translate(-30,-30) scale(0.7)"><Gear cls="gear-a" r={45} /></g>
        <g transform="translate(60,60) scale(0.55)"><Gear cls="gear-b" r={50} /></g>
        <g transform="translate(40,-20) scale(0.45)"><Gear cls="gear-c" r={40} /></g>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  6. 卡片：脉冲波纹（呼吸）                                        */
/* ------------------------------------------------------------------ */
export function PulseCard() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!root.current) return;
    const scope = createScope({ root: root.current }).add(() => {
      animate(".pulse-ring", {
        scale: [0.4, 1.6],
        opacity: [0.9, 0],
        duration: 2400,
        loop: true,
        ease: "outExpo",
        delay: stagger(600),
        transformOrigin: "50% 50%",
      });
      animate(".pulse-core", {
        scale: [1, 1.15, 1],
        duration: 1200,
        loop: true,
        ease: "inOutSine",
        transformOrigin: "50% 50%",
      });
    });
    return () => scope.revert();
  }, []);

  return (
    <svg viewBox="0 0 200 200" className="w-full h-full">
      <g className="text-mint-500" transform="translate(100,100)">
        {[0, 1, 2, 3].map((i) => (
          <circle
            key={i}
            className="pulse-ring"
            cx="0"
            cy="0"
            r="30"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
        ))}
        <circle className="pulse-core" cx="0" cy="0" r="14" fill="currentColor" />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  通用卡片容器（带滚动入场）                                        */
/* ------------------------------------------------------------------ */
export function Card({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            animate(e.target, {
              opacity: [0, 1],
              translateY: [40, 0],
              duration: 800,
              ease: "outExpo",
            });
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="opacity-0 group rounded-2xl border border-ink-600/60 bg-ink-800/40 backdrop-blur p-5 shadow-panel hover:border-ember-500/50 transition-colors"
    >
      <div className="aspect-square w-full mb-4 rounded-xl bg-ink-900/60 border border-ink-600/40 flex items-center justify-center overflow-hidden">
        {children}
      </div>
      <h3 className="font-pixel text-xs text-ember-400 tracking-wider">{title}</h3>
      <p className="mt-2 font-mono text-[11px] text-ink-300 leading-relaxed">
        {subtitle}
      </p>
    </div>
  );
}
