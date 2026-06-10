import { Metadata } from "next";
import { getAllBarsAdmin } from "@/actions/bar.actions";
import AdminBarActions from "@/components/features/AdminBarActions";
import LineNotifySettings from "@/components/features/LineNotifySettings";
import { saveLineSettings, testLineMessage } from "@/actions/bar.actions";
import Badge from "@/components/ui/Badge";
import styles from "./admin-bars.module.css";

export const metadata: Metadata = { title: "จัดการร้าน" };

export default async function AdminBarsPage() {
  const bars = await getAllBarsAdmin();

  return (
    <div>
      <div className={styles.header}>
        <h1 className={styles.pageTitle}>จัดการร้าน</h1>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>รูป</th>
              <th>ชื่อ</th>
              <th>ที่ตั้ง</th>
              <th>เวลา</th>
              <th>โต๊ะ</th>
              <th>LINE</th>
              <th>สถานะ</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {bars.map((bar) => (
              <tr key={bar.id}>
                <td>
                  <div
                    className={styles.thumbnail}
                    style={{
                      backgroundImage: `url(${bar.imageUrl})`,
                      backgroundColor: "var(--bg-tertiary)",
                    }}
                  />
                </td>
                <td className={styles.nameCell}>{bar.name}</td>
                <td>{bar.location}</td>
                <td>{bar.openTime}-{bar.closeTime}</td>
                <td>{bar._count.tables}</td>
                <td>
                  <LineNotifySettings
                    barId={bar.id}
                    barName={bar.name}
                    currentChannelToken={bar.lineChannelToken}
                    currentTargetId={bar.lineTargetId}
                    onSave={saveLineSettings}
                    onTest={testLineMessage}
                  />
                </td>
                <td>
                  <Badge variant={bar.isActive ? "success" : "danger"}>
                    {bar.isActive ? "เปิด" : "ปิด"}
                  </Badge>
                </td>
                <td>
                  <AdminBarActions barId={bar.id} isActive={bar.isActive} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
