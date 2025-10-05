import { useState } from "react";
import { Link } from "react-router-dom";
import { FiBell } from "react-icons/fi";
import { useNotifications } from "../hooks/useAdminData";
import { formatDateTime } from "../utils/format";
import styles from "./NotificationBell.module.scss";

const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const { data, isLoading, refetch } = useNotifications();

  const toggle = () => {
    if (!open) {
      refetch();
    }
    setOpen((prev) => !prev);
  };

  return (
    <div className={styles.wrapper}>
      <button type="button" className={styles.button} onClick={toggle} aria-label="Bildirishnomalar">
        <FiBell />
        {data && data.length > 0 && <span className={styles.badge}>{data.length}</span>}
      </button>

      {open && (
        <div className={styles.dropdown} data-card>
          <header>
            <strong>So'nggi xabarlar</strong>
          </header>

          <div className={styles.list}>
            {isLoading && <div className="skeleton" style={{ height: '48px' }} />}
            {!isLoading && data?.length === 0 && <p>Yangi bildirishnoma yo'q</p>}
            {!isLoading &&
              data?.map((item) => (
                <Link key={item.id} className={styles.item} to={item.link ?? '#'} onClick={() => setOpen(false)}>
                  <div>
                    <strong>{item.title}</strong>
                    <span>{item.message}</span>
                  </div>
                  <time>{formatDateTime(item.createdAt)}</time>
                </Link>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
