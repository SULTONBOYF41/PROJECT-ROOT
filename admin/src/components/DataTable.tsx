import type { ReactNode } from 'react';
import styles from './DataTable.module.scss';

export interface Column<T> {
  key: keyof T | string;
  header: string;
  width?: string;
  align?: 'left' | 'center' | 'right';
  render?: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  rows: T[];
  columns: Array<Column<T>>;
  keyExtractor: (row: T, index: number) => string;
  loading?: boolean;
  emptyLabel?: string;
}

export const DataTable = <T,>({ rows, columns, keyExtractor, loading = false, emptyLabel = 'Ma\'lumot topilmadi' }: DataTableProps<T>) => {
  return (
    <div className={styles.wrapper} data-card>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={String(column.key)} style={{ width: column.width }} className={column.align ? styles[column.align] : undefined}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading && (
            <tr>
              <td colSpan={columns.length}>
                <div className="skeleton" style={{ height: '56px' }} />
              </td>
            </tr>
          )}

          {!loading && rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className={styles.empty}>
                {emptyLabel}
              </td>
            </tr>
          )}

          {!loading &&
            rows.map((row, index) => (
              <tr key={keyExtractor(row, index)}>
                {columns.map((column) => (
                  <td key={String(column.key)} className={column.align ? styles[column.align] : undefined}>
                    {column.render ? column.render(row) : (row as Record<string, ReactNode>)[column.key as keyof T]}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
};
