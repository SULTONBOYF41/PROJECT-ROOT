import styles from './Pagination.module.scss';

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
}

const Pagination = ({ page, pageSize, total, onChange }: PaginationProps) => {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const canGoBack = page > 1;
  const canGoForward = page < totalPages;

  return (
    <div className={styles.pagination}>
      <button type="button" disabled={!canGoBack} onClick={() => onChange(page - 1)}>
        Oldingi
      </button>
      <span>
        Sahifa {page} / {totalPages}
      </span>
      <button type="button" disabled={!canGoForward} onClick={() => onChange(page + 1)}>
        Keyingi
      </button>
    </div>
  );
};

export default Pagination;
