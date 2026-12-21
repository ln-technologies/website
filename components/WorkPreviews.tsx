"use client";

import { motion, useReducedMotion } from "framer-motion";

type PreviewProps = { running: boolean };

// Each frame merges adjacent sorted runs, doubling their length with every pass.
const wave = Array.from({ length: 64 }, (_, i) =>
  Math.round(145 + 75 * Math.sin(i / 5 - 1) + 43 * Math.sin(i / 2.8) + 25 * Math.cos(i / 9))
);
const passes = [wave];
for (let width = 2; width <= wave.length; width *= 2) {
  const previous = passes[passes.length - 1];
  const next: number[] = [];
  for (let i = 0; i < wave.length; i += width) {
    next.push(...previous.slice(i, i + width).sort((a, b) => a - b));
  }
  passes.push(next);
}

export function SortPreview({ running }: PreviewProps) {
  const reduced = useReducedMotion();
  return (
    <svg className="size-full" viewBox="0 0 720 400">
      <defs>
        <linearGradient id="work-fin" x2="0" y2="1">
          <stop stopColor="#ffda9b" />
          <stop offset=".12" stopColor="#ff822f" />
          <stop offset=".5" stopColor="#dd3c08" />
          <stop offset="1" stopColor="#500e01" />
        </linearGradient>
        <radialGradient id="work-glow">
          <stop stopColor="#ff4b00" stopOpacity=".35" />
          <stop offset="1" stopColor="#ff4b00" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="work-fade" x2="0" y2="1">
          <stop stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
      </defs>
      <ellipse cx="360" cy="218" rx="360" ry="180" fill="url(#work-glow)" />
      <g transform="translate(42 340) skewY(-5)">
        {wave.map((value, i) => (
          <motion.g
            key={i}
            initial={false}
            animate={{
              scaleY: !running ? value / 300 : reduced
                ? passes[passes.length - 1][i] / 300
                : passes.map((pass) => pass[i] / 300),
            }}
            style={{ originY: 1 }}
            transition={{ duration: reduced ? 0 : running ? 2.4 : 0.45, ease: "easeInOut" }}
          >
            <path d={`M${i * 10} 0v-300l8 -4V0Z`} fill="url(#work-fin)" />
            <path d={`M${i * 10} -300l8 -4`} stroke="#fff3c2" strokeWidth="2" />
            <path d={`M${i * 10 + 6} 0v-303l2 -1V0Z`} fill="#410c00" opacity=".42" />
          </motion.g>
        ))}
        <rect x="-4" y="-78" width="650" height="79" fill="url(#work-fade)" />
        {wave.map((_, i) => (
          <path key={i} d={`M${i * 10 + 4} 9v${i % 8 === 0 ? 12 : 4}`} stroke="#ffffff50" />
        ))}
      </g>
    </svg>
  );
}

export function TabPreview({ running }: PreviewProps) {
  const reduced = useReducedMotion();
  return (
    <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse,#ff60002b,transparent_68%)]">
      {["#b6340a", "#f6721d", "#ffae62"].map((color, i) => (
        <motion.div
          key={color}
          initial={false}
          animate={{
            x: (i - 1) * (running ? 0 : 46) + "%",
            y: (i - 1) * (running ? 6 : 10) + "%",
            rotate: running ? 0 : (i - 1) * 10,
            scale: running ? 0.84 + i * 0.05 : 1,
          }}
          transition={{ duration: reduced ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="absolute w-[44%] aspect-[1.42] rounded-[5%/7%] overflow-hidden border border-white/30 bg-[#1a1715] shadow-2xl shadow-black/60"
        >
          <div className="flex items-center h-[14%] gap-[2%] pl-[5%]">
            {[0, 1, 2].map((dot) => <span key={dot} className="w-[2.5%] aspect-square rounded-full bg-white/45" />)}
          </div>
          <div className="relative h-[86%] overflow-hidden" style={{ background: `linear-gradient(160deg, #1a0902, ${color} 74%)` }}>
            <div className="absolute top-[19%] right-[22%] w-[22%] aspect-square rounded-full bg-[#ffedbe] shadow-[0_0_40px_#ff9900]" />
            <div className="absolute top-[48%] -left-[15%] w-full h-full rotate-[18deg] bg-[#2c0e04]/70 rounded-[45%]" />
            <div className="absolute top-[63%] left-[9%] w-[130%] h-full -rotate-[16deg] bg-[#130905] rounded-[45%]" />
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export function RallyPreview({ running }: PreviewProps) {
  const reduced = useReducedMotion();
  const play = running && !reduced;
  const transition = { duration: play ? 3 : 0, repeat: play ? Infinity : 0, ease: "linear" as const };
  return (
    <svg className="size-full" viewBox="0 0 720 400">
      <defs>
        <pattern id="court" width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="2" height="2" fill="#ffb688" opacity=".16" />
        </pattern>
      </defs>
      <rect x="48" y="48" width="624" height="304" fill="url(#court)" />
      <path d="M48 48h624M48 352h624M360 48v304" stroke="#ffffff50" strokeWidth="2" strokeDasharray="8 8" />
      <g fill="#ff771f">
        <motion.rect x="76" width="14" height="80" initial={false} animate={{ y: play ? [85, 246, 85] : 85 }} transition={transition} />
        <motion.rect x="630" width="14" height="80" initial={false} animate={{ y: play ? [90, 235, 90] : 214 }} transition={transition} />
      </g>
      <motion.rect
        width="16" height="16" fill="#fff2cd" style={{ filter: "drop-shadow(0 0 12px #ff6500)" }}
        initial={false}
        animate={play ? { x: [90, 614, 90], y: [117, 336, 48, 117] } : { x: running ? 614 : 235, y: running ? 246 : 195 }}
        transition={{ ...transition, y: { ...transition, times: [0, 0.38, 0.88, 1] } }}
      />
    </svg>
  );
}
