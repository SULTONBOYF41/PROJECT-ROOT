import { type IconType } from "react-icons";
import { FiBarChart2, FiBox, FiHome, FiSettings, FiShoppingBag, FiUserCheck, FiUsers } from "react-icons/fi";

export interface NavItem {
  to: string;
  label: string;
  icon: IconType;
}

export const NAVIGATION_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Boshqaruv paneli', icon: FiHome },
  { to: '/orders', label: 'Buyurtmalar', icon: FiShoppingBag },
  { to: '/users', label: 'Mijozlar', icon: FiUsers },
  { to: '/employees', label: 'Xodimlar', icon: FiUserCheck },
  { to: '/inventory', label: 'Ombor', icon: FiBox },
  { to: '/reports', label: 'Hisobotlar', icon: FiBarChart2 },
  { to: '/settings', label: 'Sozlamalar', icon: FiSettings }
];
