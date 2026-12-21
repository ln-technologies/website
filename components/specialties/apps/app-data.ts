// Data and state for the "Tap through an app" demo.
// Dependency-free so Node's test runner can import it directly.

export type AppBusinessId = "bakery" | "gym" | "groomer";

export type AppItem = { id: string; name: string; detail: string; priceCents: number };

export type AppBusiness = {
  label: string;
  defaultName: string;
  greeting: string;
  listTab: string;
  cartTab: string;
  addLabel: string;
  confirmLabel: string;
  doneTitle: string;
  notification: string;
  /** 1 for bookings (you can't book the same class twice), more for orders. */
  maxPerItem: number;
  items: AppItem[];
};

export const APP_BUSINESSES: Record<AppBusinessId, AppBusiness> = {
  bakery: {
    label: "Bakery",
    defaultName: "Crumb",
    greeting: "Fresh out of the oven",
    listTab: "Menu",
    cartTab: "Bag",
    addLabel: "Add",
    confirmLabel: "Place order",
    doneTitle: "Order placed",
    notification: "Your order is ready for pickup at 8:15.",
    maxPerItem: 9,
    items: [
      { id: "croissant", name: "Butter croissant", detail: "Laminated, 27 layers", priceCents: 375 },
      { id: "sourdough", name: "Country sourdough", detail: "48-hour ferment", priceCents: 850 },
      { id: "bun", name: "Cardamom bun", detail: "Swedish-style knot", priceCents: 425 },
      { id: "latte", name: "Oat latte", detail: "Double shot", priceCents: 550 },
    ],
  },
  gym: {
    label: "Gym",
    defaultName: "Lift",
    greeting: "Classes this week",
    listTab: "Classes",
    cartTab: "Booked",
    addLabel: "Book",
    confirmLabel: "Confirm classes",
    doneTitle: "You're booked",
    notification: "Spin class starts in 1 hour. See you there.",
    maxPerItem: 1,
    items: [
      { id: "spin", name: "Spin", detail: "Mon 6:30 AM, 45 min", priceCents: 0 },
      { id: "strength", name: "Strength basics", detail: "Tue 12:00 PM, 50 min", priceCents: 0 },
      { id: "yoga", name: "Slow flow yoga", detail: "Wed 7:00 PM, 60 min", priceCents: 0 },
      { id: "hiit", name: "HIIT circuit", detail: "Sat 9:00 AM, 30 min", priceCents: 0 },
    ],
  },
  groomer: {
    label: "Pet groomer",
    defaultName: "Fluff",
    greeting: "Pamper your pet",
    listTab: "Services",
    cartTab: "Visit",
    addLabel: "Add",
    confirmLabel: "Book visit",
    doneTitle: "Visit booked",
    notification: "Biscuit's groom is confirmed for Sat 10:00 AM.",
    maxPerItem: 1,
    items: [
      { id: "bath", name: "Bath and brush", detail: "All coat types", priceCents: 4500 },
      { id: "cut", name: "Full haircut", detail: "Includes bath", priceCents: 7500 },
      { id: "nails", name: "Nail trim", detail: "Quick, 10 min", priceCents: 1500 },
      { id: "teeth", name: "Teeth cleaning", detail: "Fresh breath", priceCents: 2000 },
    ],
  },
};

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
