"use client";

// The draggable social-cleanup flow chart. Moved from the old Personal tools
// practice screen (components/PersonalToolsPractice.tsx) when /about was redesigned.

import { motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  Heart,
  LogIn,
  Maximize2,
  MessageCircle,
  MessageSquareOff,
  Minus,
  Music2,
  Plus,
  Scan,
  Trash2,
  UserMinus,
  Video,
  type LucideIcon,
} from "lucide-react";
import {
  clampPan,
  distance,
  fitView,
  midpoint,
  pinch,
  wheelFactor,
  zoomAt,
  type Point,
  type Size,
  type View,
} from "./canvas-view";

// Interactive "Tool Studio" — the studio's flagship social-media hygiene
// automation, rendered as a live tool graph.

type NodeKind = "trigger" | "ai" | "branch" | "action" | "output";

type ToolNode = {
  id: string;
  kind: NodeKind;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  position: { x: number; y: number };
};

type Connection = { from: string; to: string };

type GraphPreset = {
  id: "social-automation";
  label: string;
  tagline: string;
  stat: string;
  nodes: ToolNode[];
  connections: Connection[];
};

const NODE_W = 192;
const NODE_H = 92;

const KIND_STYLE: Record<
  NodeKind,
  { border: string; chip: string; iconBox: string }
> = {
  trigger: {
    border: "border-ember/50",
    chip: "text-ember",
    iconBox: "bg-ember/15 border-ember/45 text-ember",
  },
  ai: {
    border: "border-ember/30",
    chip: "text-ember-soft",
    iconBox: "bg-ember/8 border-ember/30 text-ember-soft",
  },
  branch: {
    border: "border-white/25 [border-style:dashed]",
    chip: "text-white/60",
    iconBox: "bg-white/[0.05] border-white/25 text-white/85",
  },
  action: {
    border: "border-white/15",
    chip: "text-white/55",
    iconBox: "bg-white/[0.035] border-white/15 text-white/75",
  },
  output: {
    border: "border-white/10",
    chip: "text-white/40",
    iconBox: "bg-white/[0.02] border-white/10 text-white/55",
  },
};

const KIND_LABEL: Record<NodeKind, string> = {
  trigger: "Trigger",
  ai: "AI step",
  branch: "Branch",
  action: "Action",
  output: "Output",
};

const SOCIAL_PRESET: GraphPreset = {
  id: "social-automation",
  label: "Social hygiene",
  tagline:
    "Log in across Instagram, Discord and TikTok. One button cleans the trail.",
  stat: "Multi-account · IG · Discord · TikTok",
  nodes: [
    {
      id: "sa-login",
      kind: "trigger",
      title: "Sign in",
      subtitle: "Multiple accounts",
      icon: LogIn,
      position: { x: 24, y: 16 },
    },
    {
      id: "sa-ig",
      kind: "ai",
      title: "Instagram",
      subtitle: "Full-account scan",
      icon: Camera,
      position: { x: 240, y: 16 },
    },
    {
      id: "sa-discord",
      kind: "ai",
      title: "Discord",
      subtitle: "Wipes any DM or server",
      icon: MessageCircle,
      position: { x: 240, y: 128 },
    },
    {
      id: "sa-tiktok",
      kind: "ai",
      title: "TikTok",
      subtitle: "Likes, reposts, follows",
      icon: Music2,
      position: { x: 240, y: 240 },
    },
    {
      id: "sa-scan",
      kind: "branch",
      title: "Account scan",
      subtitle: "Map everything",
      icon: Scan,
      position: { x: 456, y: 128 },
    },
    {
      id: "sa-wipe-dm",
      kind: "action",
      title: "Wipe a conversation",
      subtitle: "Delete every message",
      icon: MessageSquareOff,
      position: { x: 700, y: 0 },
    },
    {
      id: "sa-unrepost",
      kind: "action",
      title: "Un-repost reels",
      subtitle: "Strip them all at once",
      icon: Video,
      position: { x: 700, y: 96 },
    },
    {
      id: "sa-unlike",
      kind: "action",
      title: "Un-like videos",
      subtitle: "Mass-clear the heart",
      icon: Heart,
      position: { x: 700, y: 192 },
    },
    {
      id: "sa-uncomment",
      kind: "action",
      title: "Remove comments",
      subtitle: "Bulk delete your replies",
      icon: Trash2,
      position: { x: 700, y: 288 },
    },
    {
      id: "sa-ghosts",
      kind: "output",
      title: "Ghost tracker",
      subtitle: "One button, full list",
      icon: UserMinus,
      position: { x: 700, y: 384 },
    },
  ],
  connections: [
    { from: "sa-login", to: "sa-ig" },
    { from: "sa-login", to: "sa-discord" },
    { from: "sa-login", to: "sa-tiktok" },
    { from: "sa-ig", to: "sa-scan" },
    { from: "sa-discord", to: "sa-scan" },
    { from: "sa-tiktok", to: "sa-scan" },
    { from: "sa-scan", to: "sa-wipe-dm" },
    { from: "sa-scan", to: "sa-unrepost" },
    { from: "sa-scan", to: "sa-unlike" },
    { from: "sa-scan", to: "sa-uncomment" },
    { from: "sa-scan", to: "sa-ghosts" },
  ],
};

// ─── Graph canvas (social automation) ──────────────────────────────────────

function ConnectionPath({
  from,
  to,
  nodes,
}: {
  from: string;
  to: string;
  nodes: ToolNode[];
}) {
  const fromNode = nodes.find((n) => n.id === from);
  const toNode = nodes.find((n) => n.id === to);
  if (!fromNode || !toNode) return null;

  const sx = fromNode.position.x + NODE_W;
  const sy = fromNode.position.y + NODE_H / 2;
  const ex = toNode.position.x;
  const ey = toNode.position.y + NODE_H / 2;

  const c1x = sx + (ex - sx) * 0.55;
  const c2x = ex - (ex - sx) * 0.55;

  return (
    <path
      d={`M${sx},${sy} C${c1x},${sy} ${c2x},${ey} ${ex},${ey}`}
      fill="none"
      stroke="rgba(255,107,26,0.4)"
      strokeWidth={1.5}
      strokeDasharray="6,5"
      strokeLinecap="round"
    />
  );
}

function contentSizeOf(nodes: ToolNode[]): Size {
  const maxX = Math.max(...nodes.map((n) => n.position.x + NODE_W), 900);
  const maxY = Math.max(...nodes.map((n) => n.position.y + NODE_H), 460);
  return { width: maxX + 40, height: maxY + 40 };
}

// What the finger or mouse that's down is doing right now.
type Gesture =
  | { kind: "pan"; id: number; start: Point; view: View }
  | { kind: "node"; id: number; nodeId: string; start: Point; pos: Point; k: number }
  | { kind: "pinch"; m0: Point; d0: number; view: View };

const KEY_PAN = 60;
const KEY_ZOOM = 1.25;

// No scroll bars: the graph sits on a pan-and-zoom canvas. Computer: scroll
// wheel zooms around the cursor, drag empty space to move. Phone: drag to move,
// pinch to zoom. Boxes can still be dragged. Keyboard: arrows move, + and −
// zoom, 0 resets.
function GraphCanvas({ preset }: { preset: GraphPreset }) {
  const [nodes, setNodes] = useState<ToolNode[]>(preset.nodes);
  const [view, setView] = useState<View>({ x: 0, y: 0, k: 1 });
  const [ready, setReady] = useState(false);
  const [panning, setPanning] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const viewportRef = useRef<HTMLDivElement>(null);
  // Handlers read these refs, not state, so a gesture always works from the latest values.
  const viewRef = useRef<View>(view);
  const sizeRef = useRef<Size>({ width: 0, height: 0 });
  const contentRef = useRef<Size>(contentSizeOf(preset.nodes));
  const touchedRef = useRef(false); // once the visitor moves the view, resizes stop re-fitting it
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<Gesture | null>(null);

  const contentSize = useMemo(() => contentSizeOf(nodes), [nodes]);
  useEffect(() => {
    contentRef.current = contentSize;
  }, [contentSize]);

  const apply = useCallback((next: View) => {
    const v = clampPan(next, contentRef.current, sizeRef.current);
    viewRef.current = v;
    setView(v);
  }, []);

  const reset = useCallback(() => {
    touchedRef.current = false;
    apply(fitView(contentRef.current, sizeRef.current));
  }, [apply]);

  const zoomBy = useCallback(
    (factor: number) => {
      touchedRef.current = true;
      const { width, height } = sizeRef.current;
      apply(zoomAt(viewRef.current, { x: width / 2, y: height / 2 }, factor));
    },
    [apply],
  );

  // Fit the graph once the canvas has a size, and keep it fitted on resize
  // until the visitor has moved it themselves.
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      sizeRef.current = { width: entry.contentRect.width, height: entry.contentRect.height };
      if (touchedRef.current) apply(viewRef.current);
      else apply(fitView(contentRef.current, sizeRef.current));
      setReady(true);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [apply]);

  // The wheel zooms. React's onWheel can't cancel the page scroll, so this
  // listener is added by hand with passive: false.
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      touchedRef.current = true;
      const r = el.getBoundingClientRect();
      const at = { x: e.clientX - r.left, y: e.clientY - r.top };
      const zoomed = zoomAt(viewRef.current, at, wheelFactor(e.deltaY, e.deltaMode, e.ctrlKey));
      // A sideways trackpad swipe moves the graph left and right.
      apply({ ...zoomed, x: zoomed.x - (e.ctrlKey ? 0 : e.deltaX) });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [apply]);

  const local = (e: React.PointerEvent): Point => {
    const r = viewportRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const startPinch = () => {
    const [a, b] = [...pointers.current.values()];
    gesture.current = { kind: "pinch", m0: midpoint(a, b), d0: distance(a, b), view: viewRef.current };
    setDraggingId(null);
    setPanning(true);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const p = local(e);
    pointers.current.set(e.pointerId, p);
    e.currentTarget.setPointerCapture(e.pointerId);
    touchedRef.current = true;

    if (pointers.current.size === 2) return startPinch();
    if (pointers.current.size > 2) return;

    const nodeId = (e.target as HTMLElement).closest<HTMLElement>("[data-node-id]")?.dataset.nodeId;
    const node = nodeId ? nodes.find((n) => n.id === nodeId) : undefined;
    if (node) {
      gesture.current = { kind: "node", id: e.pointerId, nodeId: node.id, start: p, pos: node.position, k: viewRef.current.k };
      setDraggingId(node.id);
    } else {
      gesture.current = { kind: "pan", id: e.pointerId, start: p, view: viewRef.current };
      setPanning(true);
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    const p = local(e);
    pointers.current.set(e.pointerId, p);
    const g = gesture.current;
    if (!g) return;

    if (g.kind === "pinch") {
      const [a, b] = [...pointers.current.values()];
      apply(pinch(g.view, g.m0, g.d0, midpoint(a, b), distance(a, b)));
    } else if (g.id !== e.pointerId) {
      return;
    } else if (g.kind === "pan") {
      apply({ k: g.view.k, x: g.view.x + p.x - g.start.x, y: g.view.y + p.y - g.start.y });
    } else {
      // Screen pixels → graph pixels, so the box stays under the finger at any zoom.
      const x = Math.max(0, g.pos.x + (p.x - g.start.x) / g.k);
      const y = Math.max(0, g.pos.y + (p.y - g.start.y) / g.k);
      setNodes((prev) => prev.map((n) => (n.id === g.nodeId ? { ...n, position: { x, y } } : n)));
    }
  };

  const onPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.delete(e.pointerId)) return;
    const left = [...pointers.current.entries()];
    if (left.length === 1 && gesture.current?.kind === "pinch") {
      // One finger lifted mid-pinch: carry on moving with the other.
      const [id, p] = left[0];
      gesture.current = { kind: "pan", id, start: p, view: viewRef.current };
      return;
    }
    if (left.length === 0) {
      gesture.current = null;
      setDraggingId(null);
      setPanning(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const v = viewRef.current;
    const move: Record<string, [number, number]> = {
      ArrowLeft: [KEY_PAN, 0],
      ArrowRight: [-KEY_PAN, 0],
      ArrowUp: [0, KEY_PAN],
      ArrowDown: [0, -KEY_PAN],
    };
    if (move[e.key]) {
      touchedRef.current = true;
      apply({ k: v.k, x: v.x + move[e.key][0], y: v.y + move[e.key][1] });
    } else if (e.key === "+" || e.key === "=") zoomBy(KEY_ZOOM);
    else if (e.key === "-" || e.key === "_") zoomBy(1 / KEY_ZOOM);
    else if (e.key === "0") reset();
    else return;
    e.preventDefault();
  };

  const controlBtn =
    "grid size-8 place-items-center rounded-md text-white/60 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ember";

  return (
    <div
      ref={viewportRef}
      className={`relative h-[420px] touch-none overflow-hidden select-none outline-none focus-visible:ring-2 focus-visible:ring-ember/60 focus-visible:ring-inset sm:h-[520px] ${
        panning ? "cursor-grabbing" : "cursor-grab"
      }`}
      style={{
        // The dot grid moves and scales with the graph, so the canvas feels endless.
        backgroundImage: "radial-gradient(rgba(255,255,255,0.055) 1px, transparent 1px)",
        backgroundSize: `${22 * view.k}px ${22 * view.k}px`,
        backgroundPosition: `${view.x + 10 * view.k}px ${view.y + 10 * view.k}px`,
      }}
      role="region"
      // Dragging here moves the graph, not the services slider.
      data-no-swipe
      aria-label="Tool workflow canvas. Arrow keys move, plus and minus zoom, 0 resets."
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onKeyDown={onKeyDown}
    >
      <div
        className="absolute top-0 left-0 transition-opacity duration-300"
        style={{
          width: contentSize.width,
          height: contentSize.height,
          transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})`,
          transformOrigin: "0 0",
          opacity: ready ? 1 : 0,
        }}
      >
        <svg
          className="absolute top-0 left-0 pointer-events-none"
          width={contentSize.width}
          height={contentSize.height}
          style={{ overflow: "visible" }}
          aria-hidden="true"
        >
          {preset.connections.map((c) => (
            <ConnectionPath
              key={`${c.from}-${c.to}`}
              from={c.from}
              to={c.to}
              nodes={nodes}
            />
          ))}
        </svg>

        {nodes.map((node) => {
          const Icon = node.icon;
          const style = KIND_STYLE[node.kind];
          const isDragging = draggingId === node.id;
          return (
            <motion.div
              key={node.id}
              data-node-id={node.id}
              style={{
                x: node.position.x,
                y: node.position.y,
                width: NODE_W,
                transformOrigin: "0 0",
                zIndex: isDragging ? 50 : undefined,
              }}
              className={`absolute ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: isDragging ? 1.04 : 1, opacity: 1 }}
              transition={{ duration: 0.25 }}
              whileHover={isDragging ? undefined : { scale: 1.02 }}
              aria-label={`${KIND_LABEL[node.kind]}: ${node.title}`}
            >
              <div
                className={`relative rounded-xl border ${style.border} bg-ink-elev/85 backdrop-blur-sm p-3 transition-shadow ${
                  isDragging ? "shadow-xl shadow-ember/10" : ""
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${style.iconBox}`}
                    aria-hidden
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-[9px] tracking-[0.25em] uppercase mb-0.5 font-medium ${style.chip}`}
                    >
                      {KIND_LABEL[node.kind]}
                    </p>
                    <h3 className="text-white text-[13px] font-medium leading-tight truncate">
                      {node.title}
                    </h3>
                  </div>
                </div>
                <p className="mt-2 text-[10px] leading-relaxed text-white/40">
                  {node.subtitle}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Zoom buttons, for anyone without a wheel or a touch screen. */}
      <div
        className="absolute right-3 bottom-3 flex items-center gap-0.5 rounded-lg border border-white/10 bg-ink-elev/90 p-0.5 backdrop-blur-sm"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <button type="button" aria-label="Zoom out" title="Zoom out" onClick={() => zoomBy(1 / KEY_ZOOM)} className={controlBtn}>
          <Minus size={14} aria-hidden />
        </button>
        <span className="w-10 text-center text-[11px] text-white/45 tabular-nums" aria-hidden>
          {Math.round(view.k * 100)}%
        </span>
        <button type="button" aria-label="Zoom in" title="Zoom in" onClick={() => zoomBy(KEY_ZOOM)} className={controlBtn}>
          <Plus size={14} aria-hidden />
        </button>
        <button type="button" aria-label="Fit to screen" title="Fit to screen" onClick={reset} className={controlBtn}>
          <Maximize2 size={13} aria-hidden />
        </button>
      </div>
    </div>
  );
}

export default function AutomationGraph() {
  const preset = SOCIAL_PRESET;
  return (
    <div>
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inset-0 rounded-full bg-ember/80" />
            <motion.span
              aria-hidden
              animate={{ scale: [1, 2.4, 2.4], opacity: [0.6, 0, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
              className="absolute inset-0 rounded-full bg-ember"
            />
          </span>
          <span className="text-[13px] text-white/70">{preset.label}</span>
        </div>
        <p className="text-[12px] text-white/40">
          <span className="pointer-coarse:hidden">Scroll to zoom · drag to move</span>
          <span className="hidden pointer-coarse:inline">Pinch to zoom · drag to move</span>
        </p>
      </div>

      <GraphCanvas preset={preset} />

      <p className="border-t border-white/[0.06] px-4 py-3 text-[12px] text-white/45">{preset.tagline}</p>
    </div>
  );
}
