import { Metadata } from "next";
import { requireManager } from "@/lib/auth-utils";
import { getManagerDashboardStats } from "@/actions/manager.actions";
import { formatPrice, formatShortDate, getStatusLabel } from "@/utils/format";
import Badge from "@/components/ui/Badge";
import styles from "./dashboard.module.css";

export const metadata: Metadata = { title: "Manager Dashboard" };

export default async function ManagerDashboardPage() {
  const { managedBars } = await requireManager();
  const barIds = managedBars.map((mb) => mb.bar.id);
  const stats = await getManagerDashboardStats(barIds);

  return (
    <div>
      <h1 className={styles.pageTitle}>Dashboard</h1>

      <div className={`${styles.statsGrid} stagger-children`}>
        <div className={styles.statCard}>
          <span className={styles.statIcon}>🪑</span>
          <div>
            <p className={styles.statValue}>{stats.totalTables}</p>
            <p className={styles.statLabel}>โต๊ะทั้งหมด</p>
          </div>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statIcon}>📅</span>
          <div>
            <p className={styles.statValue}>{stats.todayReservations}</p>
            <p className={styles.statLabel}>จองวันนี้</p>
          </div>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statIcon}>💰</span>
          <div>
            <p className={styles.statValue}>{formatPrice(stats.totalRevenue)}</p>
            <p className={styles.statLabel}>รายได้รวม</p>
          </div>
        </div>
      </div>

      <section className={styles.barsSection}>
        <h2 className={styles.sectionTitle}>ร้านที่ดูแล</h2>
        <div className={styles.barsGrid}>
          {stats.barNames.map((name) => (
            <span key={name} className={styles.barChip}>
              🍸 {name}
            </span>
          ))}
        </div>
      </section>

      <section className={styles.recentSection}>
        <h2 className={styles.sectionTitle}>การจองล่าสุด</h2>
        {stats.recentReservations.length === 0 ? (
          <p className={styles.emptyText}>ยังไม่มีการจอง</p>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>ลูกค้า</th>
                  <th>ร้าน</th>
                  <th>โต๊ะ</th>
                  <th>วันที่</th>
                  <th>สถานะ</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentReservations.map((res: any) => {
                  const variant =
                    res.status === "CONFIRMED" ? "success" :
                    res.status === "CANCELLED" ? "danger" : "warning";
                  return (
                    <tr key={res.id}>
                      <td>{res.user.name}</td>
                      <td>{res.table.bar.name}</td>
                      <td>โต๊ะ {res.table.tableNumber}</td>
                      <td>{formatShortDate(res.reserveDate)}</td>
                      <td><Badge variant={variant}>{getStatusLabel(res.status)}</Badge></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
