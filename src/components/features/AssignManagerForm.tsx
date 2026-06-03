"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { assignManagerToBar } from "@/actions/admin-manager.actions";
import styles from "./AssignManagerForm.module.css";

interface User {
  id: string;
  name: string | null;
  email: string | null;
  role: string;
}

interface Bar {
  id: string;
  name: string;
}

interface Props {
  users: User[];
  bars: Bar[];
}

export default function AssignManagerForm({ users, bars }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setMessage(null);

    const result = await assignManagerToBar(formData);

    if (result.success) {
      setMessage({ type: "success", text: "กำหนดผู้จัดการสำเร็จ" });
      router.refresh();
    } else {
      setMessage({ type: "error", text: result.error || "เกิดข้อผิดพลาด" });
    }

    setLoading(false);
  }

  return (
    <div className={styles.form}>
      <h3 className={styles.formTitle}>➕ กำหนดผู้จัดการ</h3>
      <form action={handleSubmit}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>เลือกผู้ใช้</label>
            <select name="userId" required className={styles.formSelect} defaultValue="">
              <option value="" disabled>-- เลือกผู้ใช้ --</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name || "ไม่ระบุชื่อ"} ({user.email}) — {user.role}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>เลือกร้าน</label>
            <select name="barId" required className={styles.formSelect} defaultValue="">
              <option value="" disabled>-- เลือกร้าน --</option>
              {bars.map((bar) => (
                <option key={bar.id} value={bar.id}>{bar.name}</option>
              ))}
            </select>
          </div>
          <button type="submit" disabled={loading} className={styles.submitBtn}>
            {loading ? "กำลังบันทึก..." : "กำหนด"}
          </button>
        </div>
      </form>
      {message && (
        <div className={`${styles.message} ${styles[message.type]}`}>
          {message.text}
        </div>
      )}
    </div>
  );
}
