// Data, state and pretend-backend rules for the full-stack app demo: a bakery
// ordering app whose every tap talks to a backend you can watch.
// Dependency-free so Node's test runner can import it directly.

export type AppItem = { id: string; name: string; detail: string; priceCents: number };

export const DEFAULT_APP_NAME = "Crumb";
export const MAX_PER_ITEM = 9;

export const MENU: readonly AppItem[] = [
  { id: "croissant", name: "Butter croissant", detail: "Laminated, 27 layers", priceCents: 375 },
  { id: "sourdough", name: "Country sourdough", detail: "48-hour ferment", priceCents: 850 },
  { id: "bun", name: "Cardamom bun", detail: "Swedish-style knot", priceCents: 425 },
  { id: "latte", name: "Oat latte", detail: "Double shot", priceCents: 550 },
];

export type AppTab = "home" | "list" | "cart" | "done";
export type AppState = { tab: AppTab; cart: Record<string, number> };

export const INITIAL_APP_STATE: AppState = { tab: "home", cart: {} };

export type AppAction =
  | { type: "go"; tab: AppTab }
  | { type: "add"; id: string; max: number }
  | { type: "remove"; id: string }
  | { type: "confirm" }
  | { type: "reset" };

export function appReducer(s: AppState, a: AppAction): AppState {
  switch (a.type) {
    case "go":
      return { ...s, tab: a.tab };
    case "add": {
      const n = s.cart[a.id] ?? 0;
      if (n >= a.max) return s;
      return { ...s, cart: { ...s.cart, [a.id]: n + 1 } };
    }
    case "remove": {
      const n = s.cart[a.id] ?? 0;
      if (n === 0) return s;
      const cart = { ...s.cart };
      if (n === 1) delete cart[a.id];
      else cart[a.id] = n - 1;
      return { ...s, cart };
    }
    case "confirm":
      return cartCount(s.cart) === 0 ? s : { tab: "done", cart: {} };
    case "reset":
      return INITIAL_APP_STATE;
  }
}

export function cartCount(cart: Record<string, number>): number {
  return Object.values(cart).reduce((sum, n) => sum + n, 0);
}

export function cartTotalCents(cart: Record<string, number>, items: readonly AppItem[]): number {
  return items.reduce((sum, item) => sum + (cart[item.id] ?? 0) * item.priceCents, 0);
}

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

/** "2× Butter croissant, 1× Oat latte", in menu order. */
export function orderSummary(cart: Record<string, number>, items: readonly AppItem[]): string {
  return items
    .filter((item) => cart[item.id])
    .map((item) => `${cart[item.id]}× ${item.name}`)
    .join(", ");
}

// ── The pretend backend ────────────────────────────────────────────────────

export type Network = "fast" | "slow";
export type ServerMode = "up" | "down";
export type Method = "GET" | "PUT" | "POST" | "PATCH";

/** Round-trip time for one request. `rand` is 0..1 (Math.random in the app). */
export function latencyMs(network: Network, rand: number): number {
  const [lo, hi] = network === "fast" ? [60, 180] : [900, 1600];
  return Math.round(lo + (hi - lo) * Math.min(1, Math.max(0, rand)));
}

/** What the server answers: 503 during an outage, 201 for a new order, 200 otherwise. */
export function responseStatus(method: Method, server: ServerMode): number {
  if (server === "down") return 503;
  return method === "POST" ? 201 : 200;
}

export type OrderStatus = "paid" | "preparing" | "ready";

/** The steps an order moves through after it's placed, as the kitchen updates it. */
export const ORDER_STEPS: readonly { status: OrderStatus; label: string }[] = [
  { status: "paid", label: "Paid" },
  { status: "preparing", label: "Preparing" },
  { status: "ready", label: "Ready for pickup" },
];

export const FIRST_ORDER_ID = 1042;
