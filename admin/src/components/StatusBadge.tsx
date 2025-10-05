import classNames from 'classnames';
import styles from './StatusBadge.module.scss';
import { formatStatus } from '../utils/format';
import type { OrderStatus } from '../types';

const StatusBadge = ({ status }: { status: OrderStatus }) => (
  <span className={classNames(styles.badge, styles[status])}>{formatStatus(status)}</span>
);

export default StatusBadge;
