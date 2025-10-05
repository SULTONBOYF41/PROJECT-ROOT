import type { FormEvent } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { FiFilter, FiRefreshCw, FiSearch } from 'react-icons/fi';
import { DataTable, type Column } from '../components/DataTable';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import { useAdminContext } from '../context/AdminContext';
import { useOrders } from '../hooks/useAdminData';
import { formatCurrency, formatDateTime, formatSource } from '../utils/format';
import type { OrderFilters } from '../api/admin';
import type { OrderStatus, OrderSummary, Source } from '../types';
import styles from './OrdersPage.module.scss';

const statusOptions: Array<{ value?: OrderStatus; label: string }> = [
  { label: 'Barcha holatlar' },
  { label: 'Kutilmoqda', value: 'pending' },
  { label: 'Jarayonda', value: 'in_progress' },
  { label: 'Yakunlangan', value: 'completed' },
  { label: 'Bekor qilingan', value: 'cancelled' }
];

const sourceOptions: Array<{ value?: Source; label: string }> = [
  { label: "Barcha manbalar" },
  { label: "Do'kondagi", value: 'in_store' },
  { label: "Veb-sayt", value: 'website' },
  { label: "Mobil ilova", value: 'mobile_app' },
  { label: "Telegram", value: 'telegram' },
  { label: "Boshqa", value: 'other' }
];

const OrdersPage = () => {
  const { selectedBranchId } = useAdminContext();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<OrderStatus | undefined>();
  const [source, setSource] = useState<Source | undefined>();
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState<string | undefined>();
  const [dateTo, setDateTo] = useState<string | undefined>();

  useEffect(() => {
    setPage(1);
  }, [selectedBranchId, source]);

  const filters: OrderFilters = useMemo(
    () => ({
      page,
      pageSize: 10,
      status,
      source,
      search: search ? search.trim() : undefined,
      dateFrom: dateFrom ? new Date(dateFrom).toISOString() : undefined,
      dateTo: dateTo ? new Date(dateTo).toISOString() : undefined,
      branchId: selectedBranchId
    }),
    [selectedBranchId, dateFrom, dateTo, page, search, source, status]
  );

  const { data, isLoading, refetch, isFetching } = useOrders(filters);

  const resetFilters = () => {
    setStatus(undefined);
    setSource(undefined);
    setSearch('');
    setDateFrom(undefined);
    setDateTo(undefined);
    setPage(1);
  };

  const onSubmitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
  };

  const columns: Array<Column<OrderSummary>> = [
    {
      key: 'orderNumber',
      header: 'Buyurtma',
      render: (row) => <strong>#{row.orderNumber}</strong>
    },
    {
      key: 'userName',
      header: 'Mijoz',
      render: (row) => (
        <div className={styles.customerCell}>
          <span>{row.userName ?? '--'}</span>
          <small>{row.branchName ?? 'Filial belgilanmagan'}</small>
        </div>
      )
    },
    {
      key: 'source',
      header: 'Manba',
      render: (row) => formatSource(row.source)
    },
    {
      key: 'createdAt',
      header: 'Yaratilgan vaqt',
      render: (row) => formatDateTime(row.createdAt)
    },
    {
      key: 'status',
      header: 'Holat',
      render: (row) => <StatusBadge status={row.status} />
    },
    {
      key: 'totalAmount',
      header: 'Jami',
      align: 'right',
      render: (row) => formatCurrency(row.totalAmount)
    }
  ];

  return (
    <section className={styles.wrapper}>
      <div className={styles.filters}>
        <form className={styles.search} onSubmit={onSubmitSearch}>
          <FiSearch />
          <input
            type="search"
            placeholder="Raqam, mijoz yoki telefon orqali qidirish"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </form>

        <div className={styles.controls}>
          <div className={styles.selectGroup}>
            <FiFilter />
            <select
              value={status ?? ''}
              onChange={(event) => {
                setStatus(event.target.value ? (event.target.value as OrderStatus) : undefined);
                setPage(1);
              }}
            >
              {statusOptions.map((option) => (
                <option key={option.label} value={option.value ?? ''}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <select
            value={source ?? ''}
            onChange={(event) => {
              setSource(event.target.value ? (event.target.value as Source) : undefined);
              setPage(1);
            }}
          >
            {sourceOptions.map((option) => (
              <option key={option.label} value={option.value ?? ''}>
                {option.label}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={dateFrom ?? ''}
            onChange={(event) => setDateFrom(event.target.value || undefined)}
          />

          <input
            type="date"
            value={dateTo ?? ''}
            onChange={(event) => setDateTo(event.target.value || undefined)}
          />

          <button type="button" className={styles.resetButton} onClick={resetFilters}>
            Tozalash
          </button>

          <button type="button" className={styles.refreshButton} onClick={() => refetch()} disabled={isFetching}>
            <FiRefreshCw className={isFetching ? styles.spin : ''} />
            Yangilash
          </button>
        </div>
      </div>

      <DataTable<OrderSummary>
        rows={data?.data ?? []}
        loading={isLoading}
        columns={columns}
        keyExtractor={(row) => row.id}
      />

      {data && data.total > 0 && (
        <div className={styles.paginationWrapper}>
          <Pagination
            page={data.page}
            pageSize={data.pageSize}
            total={data.total}
            onChange={(newPage) => setPage(newPage)}
          />
        </div>
      )}
    </section>
  );
};

export default OrdersPage;

