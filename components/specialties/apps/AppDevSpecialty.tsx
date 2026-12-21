"use client";

import { useEffect, useRef, useState } from "react";
import SpecialtyShell from "../SpecialtyShell";
import { ChoiceGroup, TextField } from "../ui";
import { SPECIALTIES } from "../data";
import PhoneApp, { type PhoneApi } from "./PhoneApp";
import BackendPanel, { type EventEntry, type HttpEntry, type LogEntry, type OrderRow } from "./BackendPanel";
import {
  DEFAULT_APP_NAME,
  FIRST_ORDER_ID,
  MENU,
  cartTotalCents,
  formatPrice,
  latencyMs,
  orderSummary,
  responseStatus,
  type Method,
  type Network,
  type OrderStatus,
  type ServerMode,
} from "./app-data";

const NETWORK_OPTIONS = [
  { value: "fast", label: "Fast Wi-Fi" },
  { value: "slow", label: "Slow 3G" },
] as const;
const SERVER_OPTIONS = [
  { value: "up", label: "Online" },
  { value: "down", label: "Outage" },
] as const;

const MAX_LOG = 8;
// Opening the app loaded the menu.
const FIRST_LOG: LogEntry[] = [{ id: 0, kind: "http", from: "App", method: "GET", path: "/api/menu", status: 200, ms: 94 }];

type NewEntry = Omit<HttpEntry, "id"> | Omit<EventEntry, "id">;

export default function AppDevSpecialty() {
  // null until the visitor types, so the name shows the default.
  const [customName, setCustomName] = useState<string | null>(null);
  const [network, setNetwork] = useState<Network>("fast");
  const [server, setServer] = useState<ServerMode>("up");
  const [log, setLog] = useState<LogEntry[]>(FIRST_LOG);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [lastOrder, setLastOrder] = useState<number | null>(null);
  const appName = customName ?? DEFAULT_APP_NAME;

  // Requests read the switches when they run, not when they were created.
  const settings = useRef({ network, server });
  useEffect(() => {
    settings.current = { network, server };
  }, [network, server]);

  // Unmounting clears every pending timer, so nothing updates a gone component.
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const wait = (ms: number) => new Promise<void>((resolve) => timers.current.push(window.setTimeout(resolve, ms)));

  const seq = useRef(0);
  const orderIds = useRef(FIRST_ORDER_ID);

  const add = (entry: NewEntry) => {
    const id = ++seq.current;
    setLog((l) => [{ ...entry, id }, ...l].slice(0, MAX_LOG));
    return id;
  };
  const settle = (id: number, status: number, ms: number) =>
    setLog((l) => l.map((e) => (e.id === id && e.kind === "http" ? { ...e, status, ms } : e)));

  /** One round trip. The kitchen sits on the restaurant's fast line, whatever the phone's network. */
  const request = async (method: Method, path: string, from: "App" | "Kitchen" = "App") => {
    const id = add({ kind: "http", from, method, path, status: null });
    const ms = latencyMs(from === "Kitchen" ? "fast" : settings.current.network, Math.random());
    await wait(ms);
    const status = responseStatus(method, settings.current.server);
    settle(id, status, ms);
    return status;
  };

  // The kitchen dashboard moves an order along; during an outage it retries until it gets through.
  const advance = async (orderId: number, status: OrderStatus) => {
    while ((await request("PATCH", `/api/orders/${orderId}`, "Kitchen")) >= 400) await wait(1500);
    setOrders((rows) => rows.map((r) => (r.id === orderId ? { ...r, status } : r)));
  };

  const api: PhoneApi = {
    syncCart: async () => (await request("PUT", "/api/cart")) < 400,

    placeOrder: async (cart) => {
      const totalCents = cartTotalCents(cart, MENU);
      const id = add({ kind: "http", from: "App", method: "POST", path: "/api/orders", status: null });
      const ms = latencyMs(settings.current.network, Math.random());
      await wait(ms / 2);
      if (settings.current.server === "down") {
        await wait(ms / 2);
        settle(id, 503, ms);
        return false;
      }
      // Server side: charge the card, then store the order, then answer the app.
      add({ kind: "event", service: "Stripe", text: `Charged card ${formatPrice(totalCents)}` });
      await wait(ms / 2);
      const orderId = orderIds.current++;
      add({ kind: "event", service: "Database", text: `Saved order ${orderId}` });
      setOrders((rows) => [{ id: orderId, items: orderSummary(cart, MENU), totalCents, status: "paid" as const }, ...rows].slice(0, 4));
      setLastOrder(orderId);
      settle(id, 201, ms);

      void (async () => {
        await wait(2200);
        await advance(orderId, "preparing");
        await wait(2600);
        await advance(orderId, "ready");
        add({ kind: "event", service: "Push", text: `Sent "order ${orderId} is ready" to the phone` });
      })();
      return true;
    },
  };

  const last = orders.find((o) => o.id === lastOrder);

  const preview = (
    <div className="@container rounded-2xl border border-line bg-ink-elev p-3 sm:p-5">
      <div className="grid gap-5 @2xl:grid-cols-[300px_minmax(0,1fr)]">
        <div>
          <PhoneApp appName={appName} api={api} order={last ? { id: last.id, status: last.status } : null} />
          <p className="mt-4 text-center text-[13px] text-white/45">Tap around. Every change goes through the backend.</p>
        </div>
        <BackendPanel log={log} orders={orders} server={server} />
      </div>
    </div>
  );

  const controls = (
    <>
      <TextField label="App name" value={appName} onChange={setCustomName} maxLength={14} />
      <ChoiceGroup label="Network" options={NETWORK_OPTIONS} value={network} onChange={setNetwork} />
      <ChoiceGroup label="Server" options={SERVER_OPTIONS} value={server} onChange={setServer} />
      <p className="text-[13px] leading-relaxed text-white/45">
        Switch the server to Outage, then add to your bag or pay. The app keeps working and tells you what happened.
      </p>
    </>
  );

  return <SpecialtyShell specialty={SPECIALTIES[2]} controls={controls} preview={preview} />;
}
