export interface BottomNavItem {
  href: string;
  label: string;
  icon: string;
  active: boolean;
  center?: boolean;
  badge?: number;
  badgeLabel?: string;
}
