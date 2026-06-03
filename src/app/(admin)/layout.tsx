import { requireAdminOrManager } from "@/lib/auth-utils";
import Sidebar from "@/components/layout/Sidebar";
import styles from "./admin-layout.module.css";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await requireAdminOrManager();

  return (
    <div className={styles.adminLayout}>
      <Sidebar userRole={user.role} />
      <div className={styles.content}>
        {children}
      </div>
    </div>
  );
}
