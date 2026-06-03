import { requireManager } from "@/lib/auth-utils";
import ManagerSidebar from "@/components/layout/ManagerSidebar";
import styles from "./manager-layout.module.css";

export default async function ManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { managedBars } = await requireManager();

  return (
    <div className={styles.managerLayout}>
      <ManagerSidebar managedBars={managedBars} />
      <div className={styles.content}>
        {children}
      </div>
    </div>
  );
}
