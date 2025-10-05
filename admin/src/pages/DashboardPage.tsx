import { FiCheckCircle, FiClock, FiShoppingBag, FiTrendingUp } from 'react-icons/fi';
import StatCard from '../components/StatCard';
import { DataTable, type Column } from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import { useAdminContext } from '../context/AdminContext';
import { useDashboard } from '../hooks/useAdminData';
import { formatCurrency, formatDateTime, formatSource } from '../utils/format';
import type { OrderSummary } from '../types';
import styles from './DashboardPage.module.scss';

const DashboardPage = () => {
  const { selectedBranchId } = useAdminContext();
  const { data, isLoading } = useDashboard(selectedBranchId);

  const stats = [
    {
      title: 'Jami buyurtmalar',
      value: data ? data.totals.orders.toString() : '--',
      caption: 'Barcha kanallar bo\'yicha',
      icon: <FiShoppingBag />
    },
    {
      title: 'Daromad',
      value: data ? formatCurrency(data.totals.revenue) : '--',
      caption: 'Umumiy savdo hajmi',
      icon: <FiTrendingUp />
    },
    {
      title: 'Jarayonda',
      value: data ? data.totals.inProgress.toString() : '--',
      caption: 'Tayyorlanayotgan buyurtmalar',
      icon: <FiClock />
    },
    {
      title: 'Yakunlangan',
      value: data ? data.totals.completed.toString() : '--',
      caption: 'Topshirilgan yoki yetkazilgan',
      icon: <FiCheckCircle />
    }
  ];

  const columns: Array<Column<OrderSummary>> = [
    {
      key: 'orderNumber',
      header: 'Buyurtma',
      render: (row) => <strong>#{row.orderNumber}</strong>
    },
    { key: 'userName', header: 'Mijoz' },
    { key: 'branchName', header: 'Filial' },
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
      <div className={styles.statsGrid}>
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      <div className={styles.recentOrders}>
        <h2>So\'nggi buyurtmalar</h2>
        <DataTable<OrderSummary>
          rows={data?.recentOrders ?? []}
          loading={isLoading}
          columns={columns}
          keyExtractor={(row) => row.id}
          emptyLabel="Bu oraliqda buyurtmalar topilmadi"
        />
      </div>
    </section>
  );
};

export default DashboardPage;



