import { Metadata } from "next";
import { getAllBarsAdmin } from "@/actions/bar.actions";
import { getAllTablesAdmin } from "@/actions/table.actions";
import FloorPlanEditor from "@/components/features/FloorPlanEditor";
import styles from "../tables/admin-tables.module.css";

export const metadata: Metadata = { title: "จัดการแผนผังร้าน" };

type Props = {
  searchParams: Promise<{ barId?: string }>;
};

export default async function AdminFloorPlanPage({ searchParams }: Props) {
  const { barId } = await searchParams;
  const bars = await getAllBarsAdmin();
  
  let tables: any[] = [];
  if (barId) {
    tables = await getAllTablesAdmin(barId);
  }

  return (
    <div>
      <h1 className={styles.pageTitle}>จัดการแผนผังร้าน</h1>

      <form className={styles.filters} method="GET">
        <select name="barId" defaultValue={barId || ""} className={styles.filterSelect}>
          <option value="" disabled>-- กรุณาเลือกร้านที่ต้องการจัดผัง --</option>
          {bars.map((bar) => (
            <option key={bar.id} value={bar.id}>{bar.name}</option>
          ))}
        </select>
        <button type="submit" className={styles.filterBtn}>เลือกร้าน</button>
      </form>

      <div style={{ marginTop: "2rem" }}>
        {barId ? (
          <FloorPlanEditor
            barId={barId}
            barName={bars.find((b) => b.id === barId)?.name || "Unknown"}
            initialTables={tables}
            initialStage={bars.find((b) => b.id === barId)?.stageConfig as any}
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
