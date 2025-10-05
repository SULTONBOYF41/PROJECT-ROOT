import type { FormEvent } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { FiRefreshCw, FiSearch, FiUsers } from 'react-icons/fi';
import { DataTable, type Column } from '../components/DataTable';
import Pagination from '../components/Pagination';
import { useAdminContext } from '../context/AdminContext';
import { useUsers } from '../hooks/useAdminData';
import { formatDateTime, formatSource } from '../utils/format';
import type { UserFilters } from '../api/admin';
import type { Source, User } from '../types';
import styles from './UsersPage.module.scss';

const roleOptions = [
  { label: 'Barcha rollar', value: '' },
  { label: 'Mijozlar', value: 'customer' },
  { label: 'Menejerlar', value: 'manager' },
  { label: 'Administratorlar', value: 'admin' }
] as const;

const sourceOptions: Array<{ label: string; value?: Source }> = [
  { label: 'Barcha manbalar' },
  { label: 'Do\'kondagi', value: 'in_store' },
  { label: 'Veb-sayt', value: 'website' },
  { label: 'Mobil ilova', value: 'mobile_app' },
  { label: 'Telegram', value: 'telegram' },
  { label: 'Boshqa', value: 'other' }
];

const UsersPage = () => {
  const { selectedBranchId } = useAdminContext();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState<User['role'] | ''>('');
  const [source, setSource] = useState<Source | undefined>();

  useEffect(() => {
    setPage(1);
  }, [selectedBranchId, role, source]);

  const filters: UserFilters = useMemo(
    () => ({
      page,
      pageSize: 12,
      search: search ? search.trim() : undefined,
      role: role || undefined,
      source,
      branchId: selectedBranchId
    }),
    [page, role, search, selectedBranchId, source]
  );

  const { data, isLoading, refetch, isFetching } = useUsers(filters);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
  };

  const columns: Array<Column<User>> = [
    {
      key: 'fullName',
      header: 'Mijoz',
      render: (user) => (
        <div className={styles.customerCell}>
          <strong>{user.fullName}</strong>
          <small>{user.email ?? '--'}</small>
        </div>
      )
    },
    { key: 'phoneNumber', header: 'Telefon' },
    {
      key: 'role',
      header: 'Rol',
      render: (user) => user.role.toUpperCase()
    },
    {
      key: 'signupSource',
      header: 'Manba',
      render: (user) => formatSource(user.signupSource)
    },
    {
      key: 'branchName',
      header: 'Filial',
      render: (user) => user.branchName ?? '--'
    },
    {
      key: 'createdAt',
      header: 'Ro\'yxatdan o\'tgan sana',
      render: (user) => formatDateTime(user.createdAt)
    },
    {
      key: 'lastActiveAt',
      header: 'So\'nggi faollik',
      render: (user) => formatDateTime(user.lastActiveAt ?? undefined)
    }
  ];

  return (
    <section className={styles.wrapper}>
      <div className={styles.header}>
        <div>
          <h1>
            <FiUsers /> Mijozlar
          </h1>
          <p>Mijozlar sadoqatini, faolligini va ular afzal ko\'radigan filiallarni kuzating.</p>
        </div>

        <div className={styles.controls}>
          <form onSubmit={onSubmit} className={styles.search}>
            <FiSearch />
            <input
              type="search"
              placeholder="Mijozlarni qidirish"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </form>

          <select
            value={role}
            onChange={(event) => {
              setRole(event.target.value as User['role'] | '');
              setPage(1);
            }}
          >
            {roleOptions.map((option) => (
              <option key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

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

          <button type="button" onClick={() => refetch()} disabled={isFetching}>
            <FiRefreshCw className={isFetching ? styles.spin : ''} /> Yangilash
          </button>
        </div>
      </div>

      <DataTable<User>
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

export default UsersPage;
