import { Metadata } from "next";
import { requireManager } from "@/lib/auth-utils";
import { getManagerTables } from "@/actions/manager.actions";
import { toggleTableFormAction } from "@/actions/table.actions";
import { formatPrice } from "@/utils/format";
import Badge from "@/components/ui/Badge";
import styles from "./manager-tables.module.css";

export const metadata: Metadata = { title: "จัดการโต๊ะ — Manager" };

type Props = {
  searchParams: Promise<{ barId?: string }>;
};

export default async function ManagerTablesPage({ searchParams }: Props) {
  const { barId } = await searchParams;
  const { managedBars } = await requireManager();
  const barIds = managedBars.map((mb) => mb.bar.id);
  const allTables = await getManagerTables(barIds);

  // Filter by barId if provided (only from managed bars)
  const tables = barId
    ? allTables.filter((t: any) => t.barId === barId)
    : allTables;

  return (
    <div>
      <h1 className={styles.pageTitle}>จัดการโต๊ะ</h1>

      <form className={styles.filters} method="GET">
        <select name="barId" defaultValue={barId || ""} className={styles.filterSelect}>
          <option value="">ร้านทั้งหมด</option>
          {managedBars.map((mb) => (
            <option key={mb.bar.id} value={mb.bar.id}>{mb.bar.name}</option>
          ))}
        </select>
        <button type="submit" className={styles.filterBtn}>กรอง</button>
      </form>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ร้าน</th>
              <th>โต๊ะ</th>
              <th>ที่นั่ง</th>
              <th>ราคา/คืน</th>
              <th>สถานะ</th>
              <th style={{ textAlign: "right" }}>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {tables.map((table: any) => (
              <tr key={table.id}>
                <td>{table.bar.name}</td>
                <td>โต๊ะ {table.tableNumber}</td>
                <td>{table.seats} คน</td>
                <td>{formatPrice(table.pricePerNight)}</td>
                <td>
                  <Badge variant={table.isActive ? "success" : "danger"}>
                    {table.isActive ? "เปิด" : "ปิด"}
                  </Badge>
                </td>
                <td style={{ textAlign: "right" }}>
                  <form action={toggleTableFormAction}>
                    <input type="hidden" name="id" value={table.id} />
                    <button
                      type="submit"
                      style={{
                        padding: "6px 12px",
                        backgroundColor: table.isActive ? "var(--bg-card)" : "var(--accent-primary)",
                        color: table.isActive ? "var(--text-secondary)" : "var(--text-inverse)",
                        border: `1px solid ${table.isActive ? "var(--border-medium)" : "transparent"}`,
                        borderRadius: "var(--radius-md)",
                        fontSize: "12px",
                        fontWeight: "bold",
                        cursor: "pointer",
                      }}
                    >
                      {table.isActive ? "ปิดใช้งาน" : "เปิดใช้งาน"}
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {tables.length === 0 && (
        <p className={styles.emptyText}>ไม่พบโต๊ะ</p>
      )}
    </div>
  );
}
