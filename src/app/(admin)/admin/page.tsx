import { Metadata } from "next";
import { getDashboardStats } from "@/actions/reservation.actions";
import { formatPrice, formatShortDate, getStatusLabel } from "@/utils/format";
import Badge from "@/components/ui/Badge";
import styles from "./dashboard.module.css";

export const metadata: Metadata = { title: "Admin Dashboard" };

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div>
      <h1 className={styles.pageTitle}>Dashboard</h1>

      <div className={`${styles.statsGrid} stagger-children`}>
        <div className={styles.statCard}>
          <span className={styles.statIcon}>🍸</span>
          <div>
            <p className={styles.statValue}>{stats.totalBars}</p>
            <p className={styles.statLabel}>ร้านทั้งหมด</p>
          </div>
        </div>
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
                {stats.recentReservations.map((res) => {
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

      <section className={styles.quickStats}>
        <div className={styles.infoCard}>
          <h3>👥 สมาชิก</h3>
          <p className={styles.infoValue}>{stats.totalUsers} คน</p>
        </div>
      </section>
    </div>
  );
}
