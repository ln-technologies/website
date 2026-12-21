// Budget choices shown on the contact form. The API accepts only these.
export const BUDGETS = [
  "a free demo",
  "a low budget build",
  "a solid budget build",
  "a high budget build",
  "a custom arrangement",
] as const;

export type Budget = (typeof BUDGETS)[number];
