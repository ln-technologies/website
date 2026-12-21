"use client";

import { AnimatePresence, motion } from "framer-motion";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatPrice, type Method, type OrderStatus, type ServerMode } from "./app-data";

// What the app's backend is doing, drawn next to the phone: every request with
// its status and timing, the services it calls, and the orders table.

export type HttpEntry = { id: number; kind: "http"; from: "App" | "Kitchen"; method: Method; path: string; status: number | null; ms?: number };
export type EventEntry = { id: number; kind: "event"; service: "Stripe" | "Database" | "Push"; text: string };
export type LogEntry = HttpEntry | EventEntry;

export type OrderRow = { id: number; items: string; totalCents: number; status: OrderStatus };

const STATUS_TONE: Record<OrderStatus, string> = {
  paid: "text-white/70",
  preparing: "text-ember-soft",
  ready: "text-emerald-400",
};

function Entry({ entry }: { entry: LogEntry }) {
  if (entry.kind === "event") {
    return (
      <>
        <span className="w-16 shrink-0 text-ember-soft">{entry.service}</span>
        <span className="min-w-0 flex-1 truncate font-sans text-white/75">{entry.text}</span>
      </>
    );
  }
  const failed = entry.status !== null && entry.status >= 400;
  return (
    <>
      <span className="w-16 shrink-0 font-sans text-white/40">{entry.from}</span>
      <span className="w-11 shrink-0 text-white/80">{entry.method}</span>
      <span className="min-w-0 flex-1 truncate text-white/60">{entry.path}</span>
      <span className={cn("w-8 shrink-0 text-right", failed ? "text-red-400" : "text-emerald-400")}>
        {entry.status ?? <LoaderCircle size={12} className="ml-auto animate-spin text-white/50" aria-label="waiting" />}
      </span>
      <span className="w-14 shrink-0 text-right text-white/35 tabular-nums">{entry.ms !== undefined ? `${entry.ms} ms` : ""}</span>
    </>
  );
}

export default function BackendPanel({ log, orders, server }: { log: LogEntry[]; orders: OrderRow[]; server: ServerMode }) {
  return (
    <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-black/50">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3">
        <p className="text-[13px] text-white">Backend</p>
        <span className="inline-flex items-center gap-1.5 text-[12px] text-white/60">
          <span aria-hidden className={cn("size-1.5 rounded-full transition-colors", server === "up" ? "bg-emerald-400" : "bg-red-400")} />
          {server === "up" ? "Online" : "Outage"}
        </span>
      </div>

      <div className="px-4 pt-3 pb-2">
        <p className="mb-2 text-[12px] text-white/45">Activity</p>
        <ol aria-label="Backend activity, newest first" className="h-[236px] space-y-0.5 overflow-hidden font-mono text-[11px]">
          <AnimatePresence initial={false}>
            {log.map((entry) => (
              <motion.li
                key={entry.id}
                layout="position"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="flex h-7 items-center gap-2"
              >
                <Entry entry={entry} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      </div>

      <div className="mt-auto border-t border-white/[0.06] px-4 py-3">
        <p className="mb-2 text-[12px] text-white/45">Database: orders</p>
        {orders.length === 0 ? (
          <p className="py-3 text-[12px] text-white/35">No orders yet. Place one in the app.</p>
        ) : (
          <table className="w-full table-fixed text-left font-mono text-[11px]">
            <thead className="text-white/35">
              <tr>
                <th scope="col" className="w-12 pb-1.5 font-normal">id</th>
                <th scope="col" className="pb-1.5 font-normal">items</th>
                <th scope="col" className="w-16 pb-1.5 text-right font-normal">total</th>
                <th scope="col" className="w-20 pb-1.5 text-right font-normal">status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <motion.tr
                  key={o.id}
                  initial={{ backgroundColor: "rgba(255,107,26,0.18)" }}
                  animate={{ backgroundColor: "rgba(255,107,26,0)" }}
                  transition={{ duration: 1.6 }}
                  className="border-t border-white/[0.05]"
                >
                  <td className="py-1.5 text-white/60">{o.id}</td>
                  <td className="truncate py-1.5 pr-2 text-white/75">{o.items}</td>
                  <td className="py-1.5 text-right text-white/75 tabular-nums">{formatPrice(o.totalCents)}</td>
                  <td className={cn("py-1.5 text-right transition-colors duration-500", STATUS_TONE[o.status])}>{o.status}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
