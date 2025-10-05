import styles from './ComingSoonPage.module.scss';

const ComingSoonPage = ({ title }: { title: string }) => (
  <section className={styles.wrapper}>
    <div data-card>
      <h1>{title}</h1>
      <p>Mobil ilova va savdo kanallari ishga tayyor bo'lgach, ushbu modulga ulaymiz.</p>
    </div>
  </section>
);

export default ComingSoonPage;
