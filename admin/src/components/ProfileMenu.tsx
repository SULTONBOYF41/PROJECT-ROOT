import { useState } from "react";
import { FiLogOut, FiUser } from "react-icons/fi";
import type { AdminUser } from "../types";
import styles from "./ProfileMenu.module.scss";

interface ProfileMenuProps {
  profile: AdminUser;
  onLogout: () => void;
}

const ProfileMenu = ({ profile, onLogout }: ProfileMenuProps) => {
  const [open, setOpen] = useState(false);

  return (
    <div className={styles.wrapper}>
      <button
        type="button"
        className={styles.trigger}
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Profil"
      >
        <span className={styles.avatar}>{profile.fullName.charAt(0).toUpperCase()}</span>
        <div className={styles.meta}>
          <strong>{profile.fullName}</strong>
          <small>{profile.email}</small>
        </div>
      </button>

      {open && (
        <div className={styles.dropdown} data-card>
          <div className={styles.info}>
            <span className={styles.icon}><FiUser /></span>
            <div>
              <strong>{profile.fullName}</strong>
              <small>{profile.role}</small>
            </div>
          </div>
          <button type="button" onClick={onLogout}>
            <FiLogOut /> Chiqish
          </button>
        </div>
      )}
    </div>
  );
};

export default ProfileMenu;
