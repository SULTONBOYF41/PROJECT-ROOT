import { Link, useParams } from "react-router-dom";
import { FiArrowLeft, FiPhone, FiUser } from "react-icons/fi";
import { useUser } from "../hooks/useAdminData";
import { formatDateTime, formatSource } from "../utils/format";
import styles from "./UserDetailPage.module.scss";

const UserDetailPage = () => {
  const { id = "" } = useParams();
  const { data: user, isLoading } = useUser(id);

  if (isLoading) {
    return (
      <section className={styles.wrapper}>
        <div className="skeleton" style={{ height: '260px' }} />
      </section>
    );
  }

  if (!user) {
    return (
      <section className={styles.wrapper}>
        <div className={styles.empty}>
          <p>Mijoz topilmadi.</p>
          <Link to="/users">Mijozlar ro'yxatiga qaytish</Link>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.wrapper}>
      <Link to="/users" className={styles.backLink}>
        <FiArrowLeft /> Mijozlar ro'yxatiga qaytish
      </Link>

      <article className={styles.card} data-card>
        <header>
          <div className={styles.avatar}>
            <FiUser />
          </div>
          <div>
            <h1>{user.fullName}</h1>
            <p>{user.email ?? "Email ko'rsatilmagan"}</p>
          </div>
        </header>

        <dl className={styles.details}>
          <div>
            <dt>Telefon</dt>
            <dd>
              <FiPhone />
              <span>{user.phoneNumber}</span>
            </dd>
          </div>
          <div>
            <dt>Filial</dt>
            <dd>{user.branchName ?? 'Biriktirilmagan'}</dd>
          </div>
          <div>
            <dt>Manba</dt>
            <dd>{formatSource(user.signupSource)}</dd>
          </div>
          <div>
            <dt>Rol</dt>
            <dd>{user.role.toUpperCase()}</dd>
          </div>
          <div>
            <dt>Yaratilgan sana</dt>
            <dd>{formatDateTime(user.createdAt)}</dd>
          </div>
          <div>
            <dt>So'nggi faollik</dt>
            <dd>{formatDateTime(user.lastActiveAt ?? undefined)}</dd>
          </div>
        </dl>
      </article>
    </section>
  );
};

export default UserDetailPage;
