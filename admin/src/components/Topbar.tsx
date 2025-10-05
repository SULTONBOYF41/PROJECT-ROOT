import { FiSearch } from "react-icons/fi";
import { useBranches } from "../hooks/useAdminData";
import NotificationBell from "./NotificationBell";
import ProfileMenu from "./ProfileMenu";
import { useAuth } from "../context/AuthContext";
import styles from "./Topbar.module.scss";

interface TopbarProps {
  branchId?: string;
  onBranchChange: (branchId?: string) => void;
}

const Topbar = ({ branchId, onBranchChange }: TopbarProps) => {
  const { data: branches } = useBranches();
  const { profile, logout } = useAuth();

  return (
    <header className={styles.topbar}>
      <div className={styles.textGroup}>
        <h1 className={styles.title}>Admin boshqaruv markazi</h1>
        <p className={styles.subtitle}>
          Buyurtmalarni kuzating, mijozlarni boshqaring va filiallaringizni uyg'un holda saqlang.
        </p>
      </div>

      <div className={styles.actions}>
        <div className={styles.searchBox}>
          <FiSearch />
          <input type="search" placeholder="Tezkor qidiruv" />
        </div>

        <select
          className={styles.branchSelect}
          value={branchId ?? ''}
          onChange={(event) => {
            const value = event.target.value;
            onBranchChange(value === '' ? undefined : value);
          }}
        >
          <option value="">Barcha filiallar</option>
          {branches?.map((branch) => (
            <option key={branch.id} value={branch.id}>
              {branch.name}
            </option>
          ))}
        </select>

        <NotificationBell />

        {profile && <ProfileMenu profile={profile} onLogout={logout} />}
      </div>
    </header>
  );
};

export default Topbar;
