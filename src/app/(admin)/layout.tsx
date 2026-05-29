import { requireAdmin } from "@/lib/auth-utils";
import Sidebar from "@/components/layout/Sidebar";
import styles from "./admin-layout.module.css";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  return (
    <div className={styles.adminLayout}>
      <Sidebar />
      <div className={styles.content}>
        {children}
      </div>
    </div>
  );
}
