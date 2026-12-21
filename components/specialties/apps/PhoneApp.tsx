"use client";

import { useEffect, useReducer, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BatteryFull,
  CalendarCheck,
  Check,
  House,
  LayoutGrid,
  Minus,
  Plus,
  ShoppingBag,
  Signal,
  Wifi,
} from "lucide-react";
import { inkOn } from "../ink";
import {
  APP_BUSINESSES,
  INITIAL_APP_STATE,
  appReducer,
  cartCount,
  cartTotalCents,
  formatPrice,
  type AppBusinessId,
  type AppItem,
  type AppTab,
} from "./app-data";

// A working mini app inside a CSS phone. The parent remounts it (key) when the
// business changes, so the cart always starts empty.

const TAB_ORDER: AppTab[] = ["home", "list", "cart", "done"];

export default function PhoneApp({
  business,
  appName,
  accent,
  dark,
}: {
  business: AppBusinessId;
  appName: string;
  accent: string;
  dark: boolean;
}) {
  const b = APP_BUSINESSES[business];
  const [state, dispatch] = useReducer(appReducer, INITIAL_APP_STATE);
  const [notice, setNotice] = useState(false);
  const [direction, setDirection] = useState(1);
  const name = appName.trim() || b.defaultName;
  const count = cartCount(state.cart);
  const total = cartTotalCents(state.cart, b.items);
  const paid = b.items.some((i) => i.priceCents > 0);
  const onAccent = inkOn(accent);

  const theme = dark
    ? { bg: "#0d0d0f", card: "#1a1a1d", ink: "#ffffff", muted: "rgba(255,255,255,.55)", line: "rgba(255,255,255,.08)" }
    : { bg: "#f6f6f4", card: "#ffffff", ink: "#111111", muted: "rgba(0,0,0,.5)", line: "rgba(0,0,0,.08)" };

  const go = (tab: AppTab) => {
    setDirection(TAB_ORDER.indexOf(tab) >= TAB_ORDER.indexOf(state.tab) ? 1 : -1);
    dispatch({ type: "go", tab });
  };

  // A push notification drops in a moment after confirming, then clears itself.
  useEffect(() => {
    if (state.tab !== "done") return;
    const show = window.setTimeout(() => setNotice(true), 1200);
    const hide = window.setTimeout(() => setNotice(false), 5200);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
      setNotice(false);
    };
  }, [state.tab]);

  const stepper = (item: AppItem) => {
    const n = state.cart[item.id] ?? 0;
    if (b.maxPerItem === 1 || n === 0) {
      const full = n >= b.maxPerItem;
      return (
        <button
          type="button"
          aria-label={`${b.addLabel} ${item.name}`}
          aria-pressed={full}
          onClick={() => (full ? dispatch({ type: "remove", id: item.id }) : dispatch({ type: "add", id: item.id, max: b.maxPerItem }))}
          className="inline-flex h-8 min-w-16 items-center justify-center gap-1 rounded-full px-3 text-[12px] font-medium transition-colors"
          style={full ? { background: theme.line, color: theme.ink } : { background: accent, color: onAccent }}
        >
          {full && <Check size={12} aria-hidden />}
          {full ? (b.addLabel === "Book" ? "Booked" : "Added") : b.addLabel}
        </button>
      );
    }
    return (
      <div className="inline-flex h-8 items-center gap-1 rounded-full px-1" style={{ background: theme.line }}>
        <button type="button" aria-label={`Remove one ${item.name}`} onClick={() => dispatch({ type: "remove", id: item.id })} className="grid size-6 place-items-center rounded-full">
          <Minus size={12} aria-hidden />
        </button>
        <span className="w-4 text-center text-[12px] tabular-nums">{n}</span>
        <button type="button" aria-label={`Add one ${item.name}`} onClick={() => dispatch({ type: "add", id: item.id, max: b.maxPerItem })} className="grid size-6 place-items-center rounded-full">
          <Plus size={12} aria-hidden />
        </button>
      </div>
    );
  };

  const row = (item: AppItem) => (
    <li key={item.id} className="flex items-center gap-3 rounded-2xl p-3" style={{ background: theme.card }}>
      <span className="grid size-10 shrink-0 place-items-center rounded-xl text-sm font-semibold" style={{ background: `${accent}22`, color: accent }}>
        {item.name[0]}
      </span>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-[13px] leading-tight font-medium">{item.name}</p>
        <p className="truncate text-[11px]" style={{ color: theme.muted }}>
          {item.detail}
          {item.priceCents > 0 && ` · ${formatPrice(item.priceCents)}`}
        </p>
      </div>
      {stepper(item)}
    </li>
  );

  const screens: Record<AppTab, React.ReactNode> = {
    home: (
      <div className="space-y-4">
        <div className="rounded-3xl p-5" style={{ background: accent, color: onAccent }}>
          <p className="text-[11px] opacity-75">Good morning</p>
          <p className="mt-1 text-xl leading-tight font-semibold">{b.greeting}</p>
          <button
            type="button"
            onClick={() => go("list")}
            className="mt-4 h-8 rounded-full px-4 text-[12px] font-medium"
            style={{ background: onAccent, color: accent }}
          >
            See {b.listTab.toLowerCase()}
          </button>
        </div>
        <p className="text-[12px] font-medium" style={{ color: theme.muted }}>
          Popular
        </p>
        <ul className="space-y-2">
          {b.items.slice(0, 2).map((i) => (
            row(i)
          ))}
        </ul>
      </div>
    ),
    list: (
      <div>
        <p className="mb-3 text-lg font-semibold">{b.listTab}</p>
        <ul className="space-y-2">
          {b.items.map((i) => (
            row(i)
          ))}
        </ul>
      </div>
    ),
    cart: (
      <div className="flex h-full flex-col">
        <p className="mb-3 text-lg font-semibold">{b.cartTab}</p>
        {count === 0 ? (
          <div className="grid flex-1 place-items-center text-center">
            <div>
              <p className="text-[13px]" style={{ color: theme.muted }}>
                Nothing here yet.
              </p>
              <button
                type="button"
                onClick={() => go("list")}
                className="mt-3 h-8 rounded-full px-4 text-[12px] font-medium"
                style={{ background: accent, color: onAccent }}
              >
                Browse {b.listTab.toLowerCase()}
              </button>
            </div>
          </div>
        ) : (
          <>
            <ul className="space-y-2">
              {b.items
                .filter((i) => state.cart[i.id])
                .map((i) => (
                  row(i)
                ))}
            </ul>
            <div className="mt-auto pt-4">
              {paid && (
                <div className="mb-3 flex justify-between text-[13px]">
                  <span style={{ color: theme.muted }}>Total</span>
                  <span className="font-semibold tabular-nums">{formatPrice(total)}</span>
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  setDirection(1);
                  dispatch({ type: "confirm" });
                }}
                className="h-11 w-full rounded-2xl text-[13px] font-semibold"
                style={{ background: accent, color: onAccent }}
              >
                {b.confirmLabel}
              </button>
            </div>
          </>
        )}
      </div>
    ),
    done: (
      <div className="grid h-full place-items-center text-center">
        <div>
          <motion.span
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 16 }}
            className="mx-auto grid size-16 place-items-center rounded-full"
            style={{ background: accent, color: onAccent }}
          >
            <Check size={30} strokeWidth={3} aria-hidden />
          </motion.span>
          <p className="mt-4 text-lg font-semibold">{b.doneTitle}</p>
          <p className="mt-1 text-[12px]" style={{ color: theme.muted }}>
            We&apos;ll send a reminder before it&apos;s time.
          </p>
          <button
            type="button"
            onClick={() => {
              setDirection(-1);
              dispatch({ type: "reset" });
            }}
            className="mt-5 h-8 rounded-full px-4 text-[12px] font-medium"
            style={{ background: theme.line, color: theme.ink }}
          >
            Start over
          </button>
        </div>
      </div>
    ),
  };

  const tabs: { id: AppTab; label: string; Icon: typeof House }[] = [
    { id: "home", label: "Home", Icon: House },
    { id: "list", label: b.listTab, Icon: LayoutGrid },
    { id: "cart", label: b.cartTab, Icon: b.maxPerItem === 1 ? CalendarCheck : ShoppingBag },
  ];

  return (
    <div className="relative mx-auto h-[620px] w-[300px] max-w-full rounded-[46px] border-[10px] border-[#1c1c1e] bg-black shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)]">
      <div
        className="relative flex h-full flex-col overflow-hidden rounded-[36px] transition-colors duration-500"
        style={{ background: theme.bg, color: theme.ink }}
      >
        {/* Status bar */}
        <div className="relative flex h-11 shrink-0 items-center justify-between px-6 text-[12px] font-semibold">
          <span>9:41</span>
          <span className="absolute top-2 left-1/2 h-6 w-24 -translate-x-1/2 rounded-full bg-black" aria-hidden />
          <span className="flex items-center gap-1" aria-hidden>
            <Signal size={13} />
            <Wifi size={13} />
            <BatteryFull size={15} />
          </span>
        </div>

        {/* Push notification */}
        <AnimatePresence>
          {notice && (
            <motion.div
              role="status"
              initial={{ y: -90, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -90, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="absolute inset-x-2 top-2 z-20 flex items-start gap-2.5 rounded-2xl p-3 text-[#111] shadow-lg backdrop-blur-md"
              style={{ background: "rgba(245,245,245,.92)" }}
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-lg text-[12px] font-bold" style={{ background: accent, color: onAccent }}>
                {[...name][0]?.toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex justify-between text-[11px] font-semibold">
                  <span className="truncate">{name}</span>
                  <span className="font-normal text-black/45">now</span>
                </p>
                <p className="text-[12px] leading-snug">{b.notification}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* App header */}
        <div className="flex shrink-0 items-center justify-between px-5 pt-1 pb-3">
          <p className="truncate text-xl font-bold tracking-tight">{name}</p>
          <span className="size-8 shrink-0 rounded-full" style={{ background: `linear-gradient(135deg, ${accent}, ${accent}55)` }} aria-hidden />
        </div>

        {/* Screens */}
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            <motion.div
              key={state.tab}
              custom={direction}
              initial={{ x: `${direction * 100}%`, opacity: 0.4 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: `${direction * -40}%`, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 overflow-y-auto px-4 pb-4"
            >
              {screens[state.tab]}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Tab bar */}
        {state.tab !== "done" && (
          <nav aria-label={`${name} app`} className="flex shrink-0 justify-around border-t px-4 pt-2 pb-5" style={{ borderColor: theme.line }}>
            {tabs.map(({ id, label, Icon }) => {
              const on = state.tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={on ? "page" : undefined}
                  onClick={() => go(id)}
                  className="relative flex w-16 flex-col items-center gap-1 text-[10px] font-medium"
                  style={{ color: on ? accent : theme.muted }}
                >
                  <Icon size={19} aria-hidden />
                  {label}
                  {id === "cart" && count > 0 && (
                    <span
                      className="absolute -top-1 right-3 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[9px] font-bold tabular-nums"
                      style={{ background: accent, color: onAccent }}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </div>
  );
}
