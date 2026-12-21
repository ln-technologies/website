"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BatteryFull,
  Check,
  CloudOff,
  House,
  LayoutGrid,
  LoaderCircle,
  Minus,
  Plus,
  ShoppingBag,
  Signal,
  Wifi,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  INITIAL_APP_STATE,
  MAX_PER_ITEM,
  MENU,
  ORDER_STEPS,
  appReducer,
  cartCount,
  cartTotalCents,
  formatPrice,
  type AppAction,
  type AppItem,
  type AppTab,
  type OrderStatus,
} from "./app-data";

// A working bakery app inside a CSS phone. Every change it makes goes through
// `api`, the pretend backend the parent draws next to the phone.

export type PhoneApi = {
  /** Saves the bag on the server so it follows you to other devices. False on failure. */
  syncCart: (cart: Record<string, number>) => Promise<boolean>;
  /** Charges the card and stores the order. False when the server can't be reached. */
  placeOrder: (cart: Record<string, number>) => Promise<boolean>;
};

const TAB_ORDER: AppTab[] = ["home", "list", "cart", "done"];
const ACCENT = "#ff6b1a";
const THEME = { bg: "#0d0d0f", card: "#1a1a1d", muted: "rgba(255,255,255,.55)", line: "rgba(255,255,255,.08)" };

export default function PhoneApp({
  appName,
  api,
  order,
}: {
  appName: string;
  api: PhoneApi;
  /** The order this phone placed last, as the server sees it now. */
  order: { id: number; status: OrderStatus } | null;
}) {
  const [state, dispatch] = useReducer(appReducer, INITIAL_APP_STATE);
  const [direction, setDirection] = useState(1);
  const [offline, setOffline] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState(false);
  const alive = useRef(true);
  const name = appName.trim() || "Crumb";
  const count = cartCount(state.cart);
  const total = cartTotalCents(state.cart, MENU);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const go = (tab: AppTab) => {
    setDirection(TAB_ORDER.indexOf(tab) >= TAB_ORDER.indexOf(state.tab) ? 1 : -1);
    dispatch({ type: "go", tab });
  };

  // Changes to the bag show at once and are saved in the background.
  const change = (action: AppAction) => {
    const next = appReducer(state, action);
    if (next === state) return;
    dispatch(action);
    setFailed(false);
    void api.syncCart(next.cart).then((ok) => alive.current && setOffline(!ok));
  };

  const checkout = async () => {
    setPlacing(true);
    setFailed(false);
    const ok = await api.placeOrder(state.cart);
    if (!alive.current) return;
    setPlacing(false);
    if (!ok) return setFailed(true);
    setOffline(false);
    setDirection(1);
    dispatch({ type: "confirm" });
  };

  // The kitchen marks the order ready on its dashboard; the phone gets a push.
  const ready = order?.status === "ready";
  useEffect(() => {
    if (!ready) return;
    const show = window.setTimeout(() => setNotice(true), 250);
    const hide = window.setTimeout(() => setNotice(false), 4500);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
      setNotice(false);
    };
  }, [ready, order?.id]);

  const stepper = (item: AppItem) => {
    const n = state.cart[item.id] ?? 0;
    if (n === 0) {
      return (
        <button
          type="button"
          aria-label={`Add ${item.name}`}
          onClick={() => change({ type: "add", id: item.id, max: MAX_PER_ITEM })}
          className="inline-flex h-8 min-w-14 items-center justify-center rounded-full px-3 text-[12px] font-medium text-black"
          style={{ background: ACCENT }}
        >
          Add
        </button>
      );
    }
    return (
      <div className="inline-flex h-8 items-center gap-1 rounded-full px-1" style={{ background: THEME.line }}>
        <button type="button" aria-label={`Remove one ${item.name}`} onClick={() => change({ type: "remove", id: item.id })} className="grid size-6 place-items-center rounded-full">
          <Minus size={12} aria-hidden />
        </button>
        <span className="w-4 text-center text-[12px] tabular-nums">{n}</span>
        <button type="button" aria-label={`Add one ${item.name}`} onClick={() => change({ type: "add", id: item.id, max: MAX_PER_ITEM })} className="grid size-6 place-items-center rounded-full">
          <Plus size={12} aria-hidden />
        </button>
      </div>
    );
  };

  const row = (item: AppItem) => (
    <li key={item.id} className="flex items-center gap-3 rounded-2xl p-3" style={{ background: THEME.card }}>
      <span className="grid size-10 shrink-0 place-items-center rounded-xl text-sm font-semibold" style={{ background: `${ACCENT}22`, color: ACCENT }}>
        {item.name[0]}
      </span>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-[13px] leading-tight font-medium">{item.name}</p>
        <p className="truncate text-[11px]" style={{ color: THEME.muted }}>
          {formatPrice(item.priceCents)}, {item.detail.toLowerCase()}
        </p>
      </div>
      {stepper(item)}
    </li>
  );

  const step = order ? ORDER_STEPS.findIndex((s) => s.status === order.status) : -1;

  const screens: Record<AppTab, React.ReactNode> = {
    home: (
      <div className="space-y-4">
        <div className="rounded-3xl p-5 text-black" style={{ background: ACCENT }}>
          <p className="text-[11px] opacity-75">Good morning</p>
          <p className="mt-1 text-xl leading-tight font-semibold">Fresh out of the oven</p>
          <button type="button" onClick={() => go("list")} className="mt-4 h-8 rounded-full bg-black px-4 text-[12px] font-medium" style={{ color: ACCENT }}>
            See menu
          </button>
        </div>
        <p className="text-[12px] font-medium" style={{ color: THEME.muted }}>
          Popular
        </p>
        <ul className="space-y-2">{MENU.slice(0, 2).map(row)}</ul>
      </div>
    ),
    list: (
      <div>
        <p className="mb-3 text-lg font-semibold">Menu</p>
        <ul className="space-y-2">{MENU.map(row)}</ul>
      </div>
    ),
    cart: (
      <div className="flex h-full flex-col">
        <p className="mb-3 text-lg font-semibold">Bag</p>
        {count === 0 ? (
          <div className="grid flex-1 place-items-center text-center">
            <div>
              <p className="text-[13px]" style={{ color: THEME.muted }}>
                Nothing here yet.
              </p>
              <button type="button" onClick={() => go("list")} className="mt-3 h-8 rounded-full px-4 text-[12px] font-medium text-black" style={{ background: ACCENT }}>
                Browse menu
              </button>
            </div>
          </div>
        ) : (
          <>
            <ul className="space-y-2">{MENU.filter((i) => state.cart[i.id]).map(row)}</ul>
            <div className="mt-auto pt-4">
              {failed && (
                <p role="alert" className="mb-3 rounded-xl bg-red-500/15 px-3 py-2 text-[12px] leading-snug text-red-200">
                  Couldn&apos;t reach the server, so you weren&apos;t charged. Your bag is saved. Try again.
                </p>
              )}
              <div className="mb-3 flex justify-between text-[13px]">
                <span style={{ color: THEME.muted }}>Total</span>
                <span className="font-semibold tabular-nums">{formatPrice(total)}</span>
              </div>
              <button
                type="button"
                disabled={placing}
                onClick={() => void checkout()}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl text-[13px] font-semibold text-black disabled:opacity-80"
                style={{ background: ACCENT }}
              >
                {placing && <LoaderCircle size={15} className="animate-spin" aria-hidden />}
                {placing ? "Placing order…" : failed ? "Try again" : `Pay ${formatPrice(total)}`}
              </button>
            </div>
          </>
        )}
      </div>
    ),
    done: (
      <div className="flex h-full flex-col pt-6 text-center">
        <motion.span
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 16 }}
          className="mx-auto grid size-14 place-items-center rounded-full text-black"
          style={{ background: ACCENT }}
        >
          <Check size={26} strokeWidth={3} aria-hidden />
        </motion.span>
        <p className="mt-4 text-lg font-semibold">Order placed</p>
        {order && (
          <p className="text-[12px] tabular-nums" style={{ color: THEME.muted }}>
            Order #{order.id}
          </p>
        )}
        {/* Live status, updated by the kitchen through the backend. */}
        <ol aria-label="Order status" className="mx-auto mt-6 w-full max-w-[13rem] space-y-3 text-left">
          {ORDER_STEPS.map((s, i) => (
            <li key={s.status} className="flex items-center gap-3 text-[13px]" aria-current={i === step ? "step" : undefined}>
              <span
                className={cn(
                  "grid size-5 shrink-0 place-items-center rounded-full border transition-colors duration-500",
                  i <= step ? "border-transparent text-black" : "border-white/20",
                )}
                style={i <= step ? { background: ACCENT } : undefined}
              >
                {i <= step && <Check size={11} strokeWidth={3} aria-hidden />}
              </span>
              <span className="transition-colors duration-500" style={{ color: i <= step ? "#fff" : THEME.muted }}>
                {s.label}
              </span>
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={() => {
            setDirection(-1);
            dispatch({ type: "reset" });
          }}
          className="mx-auto mt-auto mb-2 h-8 rounded-full px-4 text-[12px] font-medium"
          style={{ background: THEME.line }}
        >
          New order
        </button>
      </div>
    ),
  };

  const tabs: { id: AppTab; label: string; Icon: typeof House }[] = [
    { id: "home", label: "Home", Icon: House },
    { id: "list", label: "Menu", Icon: LayoutGrid },
    { id: "cart", label: "Bag", Icon: ShoppingBag },
  ];

  return (
    <div className="relative mx-auto h-[620px] w-[300px] max-w-full rounded-[46px] border-[10px] border-[#1c1c1e] bg-black shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)]">
      <div className="relative flex h-full flex-col overflow-hidden rounded-[36px] text-white" style={{ background: THEME.bg }}>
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
          {notice && order && (
            <motion.div
              role="status"
              initial={{ y: -90, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -90, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="absolute inset-x-2 top-2 z-20 flex items-start gap-2.5 rounded-2xl p-3 text-[#111] shadow-lg backdrop-blur-md"
              style={{ background: "rgba(245,245,245,.92)" }}
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-lg text-[12px] font-bold text-black" style={{ background: ACCENT }}>
                {[...name][0]?.toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex justify-between text-[11px] font-semibold">
                  <span className="truncate">{name}</span>
                  <span className="font-normal text-black/45">now</span>
                </p>
                <p className="text-[12px] leading-snug">Order #{order.id} is ready for pickup.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* App header */}
        <div className="flex shrink-0 items-center justify-between px-5 pt-1 pb-3">
          <p className="truncate text-xl font-bold tracking-tight">{name}</p>
          <span className="size-8 shrink-0 rounded-full" style={{ background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT}55)` }} aria-hidden />
        </div>

        {/* Saved-on-phone banner while the server is unreachable */}
        <AnimatePresence initial={false}>
          {offline && (
            <motion.p
              role="status"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mx-4 flex shrink-0 items-center gap-2 overflow-hidden rounded-xl bg-white/[0.07] px-3 text-[11px] leading-snug"
            >
              <CloudOff size={13} className="my-2 shrink-0" aria-hidden />
              <span className="my-2">Offline. Your bag is saved on this phone and will sync later.</span>
            </motion.p>
          )}
        </AnimatePresence>

        {/* Screens */}
        <div className="relative mt-2 min-h-0 flex-1 overflow-hidden">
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
          <nav aria-label={`${name} app`} className="flex shrink-0 justify-around border-t px-4 pt-2 pb-5" style={{ borderColor: THEME.line }}>
            {tabs.map(({ id, label, Icon }) => {
              const on = state.tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={on ? "page" : undefined}
                  onClick={() => go(id)}
                  className="relative flex w-16 flex-col items-center gap-1 text-[10px] font-medium"
                  style={{ color: on ? ACCENT : THEME.muted }}
                >
                  <Icon size={19} aria-hidden />
                  {label}
                  {id === "cart" && count > 0 && (
                    <span className="absolute -top-1 right-3 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[9px] font-bold text-black tabular-nums" style={{ background: ACCENT }}>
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
