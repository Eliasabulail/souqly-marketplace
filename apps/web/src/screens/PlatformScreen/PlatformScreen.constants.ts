export const TABS = ["Overview", "Shops", "Products", "Orders", "Disputes", "Payouts", "Settings"] as const;

export type PlatformTab = (typeof TABS)[number];
