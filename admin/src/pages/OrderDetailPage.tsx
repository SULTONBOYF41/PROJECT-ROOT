import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import classNames from 'classnames';
import {
  FiArrowLeft,
  FiCheck,
  FiClock,
  FiSlash,
  FiTruck
} from 'react-icons/fi';
import StatusBadge from '../components/StatusBadge';
import { useOrder, useUpdateOrderStatus } from '../hooks/useAdminData';
import { formatCurrency, formatDateTime, formatSource } from '../utils/format';
import type { OrderStatus } from '../types';
import styles from './OrderDetailPage.module.scss';

interface StatusOption {
  value: OrderStatus;
  label: string;
  icon: ReactNode;
}

const statusOptions: StatusOption[] = [
  { value: 'pending', label: 'Kutilmoqda', icon: <FiClock /> },
  { value: 'in_progress', label: 'Jarayonda', icon: <FiTruck /> },
  { value: 'completed', label: 'Yakunlangan', icon: <FiCheck /> },
  { value: 'cancelled', label: 'Bekor qilingan', icon: <FiSlash /> }
];

const OrderDetailPage = () => {
  const { id = '' } = useParams();
  const { data: order, isLoading } = useOrder(id);
  const updateStatus = useUpdateOrderStatus(id);

  const handleStatusChange = async (status: OrderStatus) => {
    if (!order || status === order.status) {
      return;
    }

    await updateStatus.mutateAsync(status);
  };

  if (isLoading) {
    return (
      <section className={styles.wrapper}>
        <div className="skeleton" style={{ height: '320px' }} />
      </section>
    );
  }

  if (!order) {
    return (
      <section className={styles.wrapper}>
        <div className={styles.empty}>
          <p>Buyurtma topilmadi.</p>
          <Link to="/orders">Buyurtmalar ro'yxatiga qaytish</Link>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.wrapper}>
      <Link to="/orders" className={styles.backLink}>
        <FiArrowLeft /> Buyurtmalar ro'yxatiga qaytish
      </Link>

      <header className={styles.header}>
        <div>
          <h1>Buyurtma #{order.orderNumber}</h1>
          <p>
            Yaratilgan sana {formatDateTime(order.createdAt)} - Oxirgi yangilanish {formatDateTime(order.updatedAt)}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </header>

      <div className={styles.grid}>
        <article className={styles.card} data-card>
          <h2>Mijoz ma'lumotlari</h2>
          <dl>
            <div>
              <dt>Ism</dt>
              <dd>{order.userName}</dd>
            </div>
            <div>
              <dt>Filial</dt>
              <dd>{order.branchName}</dd>
            </div>
            <div>
              <dt>Manba</dt>
              <dd>{formatSource(order.source)}</dd>
            </div>
            <div>
              <dt>Belgilangan vaqt</dt>
              <dd>{order.scheduledFor ? formatDateTime(order.scheduledFor) : 'Rejalashtirilmagan'}</dd>
            </div>
          </dl>
        </article>

        <article className={styles.card} data-card>
          <h2>Holatni yangilash</h2>
          <div className={styles.statusActions}>
            {statusOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                disabled={updateStatus.isPending}
                className={classNames(styles.statusButton, {
                  [styles.active]: order.status === option.value
                })}
                onClick={() => handleStatusChange(option.value)}
              >
                {option.icon}
                <span>{option.label}</span>
              </button>
            ))}
          </div>
        </article>
      </div>

      <article className={styles.card} data-card>
        <h2>Mahsulotlar</h2>
        <ul className={styles.items}>
          {order.items?.map((item) => (
            <li key={item.id}>
              <div>
                <strong>{item.productName}</strong>
                <small>
                  {item.quantity} x {formatCurrency(item.unitPrice)}
                </small>
              </div>
              <span>{formatCurrency(item.quantity * item.unitPrice)}</span>
            </li>
          ))}
        </ul>
        <div className={styles.total}>
          <span>Jami</span>
          <strong>{formatCurrency(order.totalAmount)}</strong>
        </div>
      </article>
    </section>
  );
};

export default OrderDetailPage;

