import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

interface AdminContextValue {
  selectedBranchId?: string;
  setSelectedBranchId: (branchId?: string) => void;
}

const AdminContext = createContext<AdminContextValue | undefined>(undefined);

export const AdminProvider = ({ children }: { children: ReactNode }) => {
  const [selectedBranchId, setSelectedBranchId] = useState<string | undefined>();

  return (
    <AdminContext.Provider value={{ selectedBranchId, setSelectedBranchId }}>
      {children}
    </AdminContext.Provider>
  );
};

export function useAdminContext() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdminContext must be used within AdminProvider');
  }
  return context;
}
