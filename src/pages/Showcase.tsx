// SVG Motion 展示页 - 单页面内容网站
// 基于 Anime.js v4 制作 SVG 组件动画

import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { animate, stagger, createScope } from "animejs";
import {
  HeroDraw,
  LineDrawCard,
  MotionPathCard,
  MorphCard,
  GearsCard,
  PulseCard,
  Card,
} from "@/components/Showcase/SvgAnimations";

export default function Showcase() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!root.current) return;
    // 让 body 在该页面允许滚动
    document.body.style.overflow = "auto";
    return () => {
      document.body.style.overflow = "hidden";
    };
  }, []);

  return (
    <div ref={root} className="min-h-full bg-ink-900 bg-bead-grid text-ink-100">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-ink-900/80 border-b border-ink-600/60">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-ember-500 inline-block animate-pulse-slow" />
            <span className="font-pixel text-xs text-ember-400 tracking-widest">
              SVG · MOTION
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-6 font-mono text-xs text-ink-300">
            <a href="#hero" className="hover:text-ember-400 transition-colors">Hero</a>
            <a href="#gallery" className="hover:text-ember-400 transition-colors">Gallery</a>
            <a href="#features" className="hover:text-ember-400 transition-colors">Features</a>
            <a href="#cta" className="hover:text-ember-400 transition-colors">Get Started</a>
          </nav>
          <Link
            to="/"
            className="font-mono text-xs px-3 py-1.5 rounded-md border border-ink-600/60 text-ink-200 hover:border-ember-500/50 hover:text-ember-400 transition-colors"
          >
            ← Back to Studio
          </Link>
        </div>
      </header>

      {/* Hero 区 */}
      <section id="hero" className="relative py-20 md:py-32 px-6 overflow-hidden">
        <HeroBackground />
        <div className="relative max-w-6xl mx-auto flex flex-col items-center text-center">
          <HeroDraw />
          <p className="mt-8 max-w-2xl font-sans text-sm md:text-base text-ink-300 leading-relaxed">
            一个使用 <span className="text-ember-400">Anime.js</span> 制作的 SVG 组件动画展示。
            路径绘制、形状变形、运动轨迹、脉冲呼吸——所有动效都由原生 SVG 与 JavaScript 驱动，零栅格图、零视频。
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="https://github.com/juliangarnier/anime"
              target="_blank"
              rel="noreferrer"
              className="px-5 py-2.5 rounded-lg bg-ember-500 hover:bg-ember-400 text-ink-900 font-pixel text-[11px] tracking-wider transition-colors shadow-glow"
            >
              GitHub · 68.7k ★
            </a>
            <a
              href="#gallery"
              className="px-5 py-2.5 rounded-lg border border-ink-500 text-ink-100 font-pixel text-[11px] tracking-wider hover:border-ember-500 hover:text-ember-400 transition-colors"
            >
              浏览动效 →
            </a>
          </div>
        </div>
      </section>

      {/* 卡片画廊 */}
      <section id="gallery" className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <SectionTitle
            tag="GALLERY"
            title="动效画廊"
            desc="六种典型 SVG 组件动画：路径绘制、运动轨迹、形状变形、机械联动、脉冲呼吸。"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
            <Card
              title="01 · LINE DRAW"
              subtitle="使用 stroke 绘制动画，让线条像被手绘一样逐段画出。"
            >
              <LineDrawCard />
            </Card>
            <Card
              title="02 · MOTION PATH"
              subtitle="元素沿任意 SVG 路径运动，自动计算 translate / rotate。"
            >
              <MotionPathCard />
            </Card>
            <Card
              title="03 · PATH MORPH"
              subtitle="路径 d 属性平滑插值，从一种形状自然过渡到另一种。"
            >
              <MorphCard />
            </Card>
            <Card
              title="04 · GEARS"
              subtitle="多个 SVG 元素联动，模拟齿轮组机械传动效果。"
            >
              <GearsCard />
            </Card>
            <Card
              title="05 · PULSE"
              subtitle="脉冲波纹呼吸动画，循环错峰呈现涟漪扩散。"
            >
              <PulseCard />
            </Card>
            <Card
              title="06 · STAGGER ENTRY"
              subtitle="卡片滚动入场，元素依次错峰出现形成节奏感。"
            >
              <StaggerEntryDemo />
            </Card>
          </div>
        </div>
      </section>

      {/* 特性区 */}
      <section id="features" className="py-16 px-6 border-t border-ink-700/60">
        <div className="max-w-6xl mx-auto">
          <SectionTitle
            tag="FEATURES"
            title="为什么是 Anime.js"
            desc="轻量、声明式 API、原生支持 SVG motion，是 GitHub 上最受欢迎的 SVG 动画库之一。"
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-10">
            <FeatureItem
              icon="◐"
              title="轻量按需"
              desc="核心约 14KB，模块化按需引入，不会把没用的代码打包进生产环境。"
            />
            <FeatureItem
              icon="✦"
              title="SVG 原生支持"
              desc="内置 createDrawable / createMotionPath / morphTo，专门为 SVG 路径与形状设计。"
            />
            <FeatureItem
              icon="⌛"
              title="时间轴编排"
              desc="createTimeline 串联多动画序列，精准控制时间点与同步关系。"
            />
            <FeatureItem
              icon="↻"
              title="滚动联动"
              desc="onScroll / IntersectionObserver 触发，无需手写 scroll 监听。"
            />
            <FeatureItem
              icon="◎"
              title="弹簧物理"
              desc="createSpring / createDraggable，回弹与拖拽手感接近原生应用。"
            />
            <FeatureItem
              icon="MIT"
              title="开源协议"
              desc="MIT License，可商用、可修改，社区活跃，长期维护。"
            />
          </div>
        </div>
      </section>

      {/* 代码片段区 */}
      <section className="py-16 px-6 border-t border-ink-700/60">
        <div className="max-w-4xl mx-auto">
          <SectionTitle
            tag="QUICK START"
            title="三行代码跑起来"
            desc="安装 animejs，引入 svg 模块，即可开始制作 SVG 动画。"
          />
          <pre className="mt-8 rounded-xl border border-ink-600/60 bg-ink-900/80 p-5 overflow-x-auto text-xs font-mono leading-relaxed shadow-panel">
            <code>
              <span className="text-mint-400">{"// 1. 安装\n"}</span>
              <span className="text-ember-400">{"$ npm install animejs\n\n"}</span>
              <span className="text-mint-400">{"// 2. 引入 svg 模块\n"}</span>
              <span className="text-sun-500">{"import "}</span>
              <span className="text-ink-100">{"{ animate, createScope, svg } "}</span>
              <span className="text-sun-500">{"from "}</span>
              <span className="text-ember-400">{"'animejs';\n\n"}</span>
              <span className="text-mint-400">{"// 3. 路径绘制动画\n"}</span>
              <span className="text-sun-500">{"const "}</span>
              <span className="text-ink-100">{"draw = "}</span>
              <span className="text-ember-400">{"svg"}</span>
              <span className="text-ink-100">{".createDrawable("}</span>
              <span className="text-ember-400">{"'path'"}</span>
              <span className="text-ink-100">{");\n"}</span>
              <span className="text-ember-400">{"animate"}</span>
              <span className="text-ink-100">{"(draw, {\n"}</span>
              <span className="text-ink-100">{"  draw: "}</span>
              <span className="text-ember-400">{"['0 0', '1 1']"}</span>
              <span className="text-ink-100">{",\n"}</span>
              <span className="text-ink-100">{"  duration: "}</span>
              <span className="text-sun-500">{"2000"}</span>
              <span className="text-ink-100">{",\n"}</span>
              <span className="text-ink-100">{"  ease: "}</span>
              <span className="text-ember-400">{"'inOutQuad'"}</span>
              <span className="text-ink-100">{",\n"}</span>
              <span className="text-ink-100">{"});\n"}</span>
            </code>
          </pre>
        </div>
      </section>

      {/* CTA */}
      <section id="cta" className="py-20 px-6 border-t border-ink-700/60">
        <div className="max-w-3xl mx-auto text-center">
          <SectionTitle
            tag="GET STARTED"
            title="在你的项目里开始制作"
            desc="回到 bead-studio 主工作台，或访问 GitHub 仓库获取完整文档。"
          />
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="px-6 py-3 rounded-lg bg-ember-500 hover:bg-ember-400 text-ink-900 font-pixel text-[11px] tracking-wider transition-colors shadow-glow"
            >
              打开 Studio
            </Link>
            <a
              href="https://animejs.com/documentation/"
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3 rounded-lg border border-ink-500 text-ink-100 font-pixel text-[11px] tracking-wider hover:border-ember-500 hover:text-ember-400 transition-colors"
            >
              Anime.js 文档
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-ink-700/60 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-[11px] text-ink-400">
          <div>SVG Motion Showcase · Built with Anime.js v4 + React + Vite</div>
          <div className="flex items-center gap-4">
            <a href="https://github.com/juliangarnier/anime" target="_blank" rel="noreferrer" className="hover:text-ember-400 transition-colors">anime@GitHub</a>
            <span className="text-ink-600">·</span>
            <a href="https://animejs.com" target="_blank" rel="noreferrer" className="hover:text-ember-400 transition-colors">animejs.com</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  子组件：标题分块                                                  */
/* ------------------------------------------------------------------ */
function SectionTitle({
  tag,
  title,
  desc,
}: {
  tag: string;
  title: string;
  desc: string;
}) {
  return (
    <div className="text-center">
      <div className="font-pixel text-[10px] text-ember-400 tracking-[0.3em]">
        {tag}
      </div>
      <h2 className="mt-3 font-sans text-2xl md:text-3xl font-bold text-ink-100">
        {title}
      </h2>
      <p className="mt-3 max-w-2xl mx-auto font-sans text-sm text-ink-300 leading-relaxed">
        {desc}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  子组件：特性项                                                    */
/* ------------------------------------------------------------------ */
function FeatureItem({
  icon,
  title,
  desc,
}: {
  icon: string;
  title: string;
  desc: string;
}) {
  return (
    <div className="rounded-xl border border-ink-600/60 bg-ink-800/40 p-5 hover:border-ember-500/40 transition-colors">
      <div className="w-10 h-10 rounded-lg bg-ink-900/60 border border-ink-600/40 flex items-center justify-center text-ember-400 font-pixel text-sm">
        {icon}
      </div>
      <h3 className="mt-4 font-pixel text-[11px] text-ink-100 tracking-wider">
        {title}
      </h3>
      <p className="mt-2 font-sans text-xs text-ink-300 leading-relaxed">{desc}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  子组件：Hero 背景（缓慢漂浮的 SVG 圆点）                          */
/* ------------------------------------------------------------------ */
function HeroBackground() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const scope = createScope({ root: ref.current }).add(() => {
      animate(".bg-dot", {
        translateY: [0, -30, 0],
        opacity: [0.15, 0.5, 0.15],
        duration: 6000,
        loop: true,
        ease: "inOutSine",
        delay: stagger(400),
      });
    });
    return () => scope.revert();
  }, []);

  const dots = Array.from({ length: 18 });
  return (
    <div ref={ref} className="absolute inset-0 pointer-events-none overflow-hidden">
      <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
        {dots.map((_, i) => {
          const x = (i * 73) % 100;
          const y = (i * 37) % 100;
          return (
            <circle
              key={i}
              className="bg-dot"
              cx={`${x}%`}
              cy={`${y}%`}
              r={1 + (i % 3)}
              fill={i % 3 === 0 ? "#ff6b35" : i % 3 === 1 ? "#4ecdc4" : "#ffd23f"}
              opacity={0.2}
            />
          );
        })}
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  子组件：错峰入场演示（卡片 #6）                                   */
/* ------------------------------------------------------------------ */
function StaggerEntryDemo() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const scope = createScope({ root: ref.current }).add(() => {
      animate(".stg-box", {
        scale: [0, 1],
        opacity: [0, 1],
        duration: 700,
        delay: stagger(80),
        ease: "outBack",
        loop: true,
        alternate: true,
        loopDelay: 800,
      });
    });
    return () => scope.revert();
  }, []);

  return (
    <svg viewBox="0 0 200 200" className="w-full h-full">
      <g className="text-sun-500">
        {Array.from({ length: 5 }).map((_, i) => (
          <rect
            key={i}
            className="stg-box"
            x={20 + i * 32}
            y={80}
            width="24"
            height="40"
            rx="3"
            fill="currentColor"
            opacity={0.8}
            style={{ transformOrigin: `${32 + i * 32}px 100px` }}
          />
        ))}
      </g>
    </svg>
  );
}
