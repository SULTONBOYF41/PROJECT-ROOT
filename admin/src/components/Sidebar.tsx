import classNames from "classnames";
import { FiChevronLeft, FiLogOut } from "react-icons/fi";
import { NavLink } from "react-router-dom";
import { NAVIGATION_ITEMS } from "../constants/navigation";
import styles from "./Sidebar.module.scss";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  onLogout: () => void;
}

const Sidebar = ({ collapsed, onToggle, onLogout }: SidebarProps) => {
  return (
    <aside className={classNames(styles.sidebar, { [styles.collapsed]: collapsed })}>
      <div className={styles.header}>
        <span className={styles.logo}>Ruhshona</span>
        <button className={styles.collapseButton} type="button" onClick={onToggle}>
          <FiChevronLeft />
        </button>
      </div>

      <nav className={styles.nav}>
        {NAVIGATION_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => classNames(styles.link, { [styles.active]: isActive })}
          >
            <Icon className={styles.icon} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className={styles.footer}>
        <button className={styles.logoutButton} type="button" onClick={onLogout}>
          <FiLogOut />
          <span>Chiqish</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
