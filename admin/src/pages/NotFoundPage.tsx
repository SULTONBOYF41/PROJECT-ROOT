import { Link } from 'react-router-dom';
import styles from './NotFoundPage.module.scss';

const NotFoundPage = () => (
  <section className={styles.wrapper}>
    <div data-card>
      <h1>Sahifa topilmadi</h1>
      <p>Siz qidirgan sahifa ko'chirilgan yoki hech qachon mavjud bo'lmagan.</p>
      <Link to="/dashboard">Boshqaruv paneliga qaytish</Link>
    </div>
  </section>
);

export default NotFoundPage;
