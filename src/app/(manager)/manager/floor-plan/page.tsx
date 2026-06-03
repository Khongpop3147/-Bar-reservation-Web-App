import { Metadata } from "next";
import { requireManager } from "@/lib/auth-utils";
import { getAllTablesAdmin } from "@/actions/table.actions";
import { getBarById } from "@/actions/bar.actions";
import { verifyManagerAccess } from "@/actions/manager.actions";
import FloorPlanEditor from "@/components/features/FloorPlanEditor";
import styles from "../tables/manager-tables.module.css";

export const metadata: Metadata = { title: "จัดแผนผังร้าน — Manager" };

type Props = {
  searchParams: Promise<{ barId?: string }>;
};

export default async function ManagerFloorPlanPage({ searchParams }: Props) {
  const { barId } = await searchParams;
  const { managedBars } = await requireManager();

  let tables: any[] = [];
  let selectedBar: any = null;

  if (barId) {
    // Verify manager has access to this bar
    const hasAccess = await verifyManagerAccess(barId);
    if (hasAccess) {
      tables = await getAllTablesAdmin(barId);
      selectedBar = await getBarById(barId);
    }
  }

  return (
    <div>
      <h1 className={styles.pageTitle}>จัดแผนผังร้าน</h1>

      <form className={styles.filters} method="GET">
        <select name="barId" defaultValue={barId || ""} className={styles.filterSelect}>
          <option value="" disabled>-- กรุณาเลือกร้านที่ต้องการจัดผัง --</option>
          {managedBars.map((mb) => (
            <option key={mb.bar.id} value={mb.bar.id}>{mb.bar.name}</option>
          ))}
        </select>
        <button type="submit" className={styles.filterBtn}>เลือกร้าน</button>
      </form>

      <div style={{ marginTop: "2rem" }}>
        {barId && selectedBar ? (
          <FloorPlanEditor
            barId={barId}
            barName={selectedBar.name}
            initialTables={tables}
            initialStage={selectedBar.stageConfig as any}
          />
        ) : (
          <div className={styles.emptyText} style={{ padding: "4rem", background: "var(--bg-card)", borderRadius: "var(--radius-xl)", border: "1px dashed var(--border-medium)" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🗺️</div>
            <h3>เลือกร้านเพื่อเริ่มจัดแผนผัง</h3>
            <p style={{ color: "var(--text-tertiary)", marginTop: "0.5rem" }}>
              กรุณาเลือกร้านจาก Dropdown ด้านบนเพื่อเข้าสู่โหมดการจัดวางโต๊ะและเวที
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
