"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./LineNotifySettings.module.css";

interface Props {
  barId: string;
  barName: string;
  currentChannelToken: string | null;
  currentTargetId: string | null;
  onSave: (barId: string, channelToken: string, targetId: string) => Promise<{ success: boolean; error?: string }>;
  onTest: (barId: string) => Promise<{ success: boolean; error?: string }>;
}

export default function LineNotifySettings({
  barId,
  barName,
  currentChannelToken,
  currentTargetId,
  onSave,
  onTest,
}: Props) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [channelToken, setChannelToken] = useState(currentChannelToken || "");
  const [targetId, setTargetId] = useState(currentTargetId || "");
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const isConnected = !!currentChannelToken && !!currentTargetId;

  async function handleSave() {
    setLoading(true);
    setMessage(null);
    try {
      const result = await onSave(barId, channelToken, targetId);
      if (result.success) {
        setMessage({ type: "success", text: "บันทึกการตั้งค่าสำเร็จ!" });
        router.refresh();
      } else {
        setMessage({ type: "error", text: result.error || "เกิดข้อผิดพลาด" });
      }
    } catch {
      setMessage({ type: "error", text: "เกิดข้อผิดพลาด" });
    }
    setLoading(false);
  }

  async function handleTest() {
    setTesting(true);
    setMessage(null);
    try {
      const result = await onTest(barId);
      if (result.success) {
        setMessage({ type: "success", text: "✅ ส่งข้อความทดสอบสำเร็จ! เช็ค LINE ของคุณ" });
      } else {
        setMessage({ type: "error", text: result.error || "ส่งไม่สำเร็จ" });
      }
    } catch {
      setMessage({ type: "error", text: "เกิดข้อผิดพลาด" });
    }
    setTesting(false);
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`${styles.settingsBtn} ${isConnected ? styles.connected : ""}`}
        title={isConnected ? "เชื่อมต่อ LINE แล้ว" : "ตั้งค่า LINE Messaging"}
      >
        {isConnected ? "🟢 LINE" : "⚪ LINE"}
      </button>

      {isOpen && (
        <div className={styles.overlay} onClick={() => setIsOpen(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3>🔔 ตั้งค่า LINE Messaging API</h3>
              <button onClick={() => setIsOpen(false)} className={styles.closeBtn}>✕</button>
            </div>

            <div className={styles.modalBody}>
              <p className={styles.barName}>{barName}</p>

              <div className={styles.instructions}>
                <p className={styles.instructionTitle}>📋 วิธีตั้งค่า:</p>
                <ol>
                  <li>สร้าง LINE Official Account ที่ <a href="https://manager.line.biz/" target="_blank" rel="noopener noreferrer">manager.line.biz</a></li>
                  <li>เปิดใช้ Messaging API ที่ <a href="https://developers.line.biz/" target="_blank" rel="noopener noreferrer">developers.line.biz</a></li>
                  <li>ไปที่ Channel Settings → กด <strong>Issue</strong> เพื่อสร้าง Channel Access Token</li>
                  <li><strong>⚠️ สำคัญ!</strong> เพิ่ม Official Account เป็นเพื่อนใน LINE ก่อน</li>
                  <li>ดึง User ID จากหน้า Basic Settings ของ Channel</li>
                </ol>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.label}>Channel Access Token</label>
                <input
                  type="text"
                  value={channelToken}
                  onChange={(e) => setChannelToken(e.target.value)}
                  placeholder="วาง Channel Access Token ที่นี่..."
                  className={styles.input}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.label}>User ID / Group ID</label>
                <input
                  type="text"
                  value={targetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  placeholder="เช่น Uxxxxxxxxxx หรือ Cxxxxxxxxxx"
                  className={styles.input}
                />
                <p className={styles.hint}>User ID เริ่มต้นด้วย U, Group ID เริ่มต้นด้วย C</p>
              </div>

              {message && (
                <p className={`${styles.message} ${styles[message.type]}`} style={{ whiteSpace: "pre-line" }}>
                  {message.text}
                </p>
              )}
            </div>

            <div className={styles.modalFooter}>
              <button onClick={() => setIsOpen(false)} className={styles.cancelBtn}>ยกเลิก</button>
              {isConnected && (
                <button onClick={handleTest} disabled={testing} className={styles.testBtn}>
                  {testing ? "กำลังส่ง..." : "📨 ทดสอบส่ง"}
                </button>
              )}
              <button onClick={handleSave} disabled={loading} className={styles.saveBtn}>
                {loading ? "กำลังบันทึก..." : "💾 บันทึก"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
