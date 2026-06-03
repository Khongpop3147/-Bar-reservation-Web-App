import { Metadata } from "next";
import {
  getAllManagerAssignments,
  getAllUsersForAssignment,
  getAllBarsForAssignment,
} from "@/actions/admin-manager.actions";
import AssignManagerForm from "@/components/features/AssignManagerForm";
import RemoveManagerButton from "@/components/features/RemoveManagerButton";
import styles from "./admin-managers.module.css";
import { requireAdmin } from "@/lib/auth-utils";

export const metadata: Metadata = { title: "จัดการ Managers" };

export default async function AdminManagersPage() {
  await requireAdmin();
  const [assignments, users, bars] = await Promise.all([
    getAllManagerAssignments(),
    getAllUsersForAssignment(),
    getAllBarsForAssignment(),
  ]);

  // Count unique managers
  const uniqueManagers = new Set(assignments.map((a: any) => a.userId)).size;

  return (
    <div>
      <h1 className={styles.pageTitle}>จัดการ Managers</h1>
      <p className={styles.pageDescription}>กำหนดผู้ใช้เป็นผู้จัดการร้าน (BAR_MANAGER) เพื่อให้สิทธิ์ในการดูแลโต๊ะ การจอง และแผนผังของร้านที่ได้รับมอบหมาย</p>

      <div className={styles.statsRow}>
        <div className={styles.statCard}>
          <span className={styles.statIcon}>👤</span>
          <div>
            <p className={styles.statValue}>{uniqueManagers}</p>
            <p className={styles.statLabel}>ผู้จัดการทั้งหมด</p>
          </div>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statIcon}>🔗</span>
          <div>
            <p className={styles.statValue}>{assignments.length}</p>
            <p className={styles.statLabel}>การกำหนดทั้งหมด</p>
          </div>
        </div>
      </div>

      <AssignManagerForm users={users} bars={bars} />

      <section>
        <h2 className={styles.sectionTitle}>📋 การกำหนดปัจจุบัน</h2>

        {assignments.length === 0 ? (
          <p className={styles.emptyText}>ยังไม่มีการกำหนดผู้จัดการ</p>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>ผู้จัดการ</th>
                  <th>อีเมล</th>
                  <th>สถานะ</th>
                  <th>ร้านที่ดูแล</th>
                  <th style={{ textAlign: "right" }}>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((assignment: any) => (
                  <tr key={`${assignment.userId}-${assignment.barId}`}>
                    <td>{assignment.user.name || "ไม่ระบุชื่อ"}</td>
                    <td className={styles.emailCell}>{assignment.user.email}</td>
                    <td><span className={styles.roleCell}>{assignment.user.role}</span></td>
                    <td>{assignment.bar.name}</td>
                    <td style={{ textAlign: "right" }}>
                      <RemoveManagerButton
                        userId={assignment.userId}
                        barId={assignment.barId}
                        userName={assignment.user.name || "ไม่ระบุชื่อ"}
                        barName={assignment.bar.name}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
