import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { useAdminContext } from "../context/AdminContext";
import { useAuth } from "../context/AuthContext";
import styles from "./AdminLayout.module.scss";

const AdminLayout = () => {
  const { selectedBranchId, setSelectedBranchId } = useAdminContext();
  const { logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={`${styles.layout} ${collapsed ? styles.collapsed : ''}`}>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} onLogout={logout} />
      <div className={styles.main}>
        <Topbar branchId={selectedBranchId} onBranchChange={setSelectedBranchId} />
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
