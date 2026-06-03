"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toggleBarActive, deleteBar } from "@/actions/bar.actions";
import styles from "./AdminBarActions.module.css";

interface Props {
  barId: string;
  isActive: boolean;
}

export default function AdminBarActions({ barId, isActive }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleToggle() {
    setLoading(true);
    await toggleBarActive(barId);
    router.refresh();
    setLoading(false);
  }

  async function handleDelete() {
    if (!confirm("ยืนยันลบร้านนี้?")) return;
    setLoading(true);
    const result = await deleteBar(barId);
    if (!result.success) alert(result.error);
    router.refresh();
    setLoading(false);
  }

  return (
    <div className={styles.actions}>
      <button onClick={handleToggle} disabled={loading} className={styles.toggleBtn}>
        {isActive ? "ปิด" : "เปิด"}
      </button>
      <button onClick={handleDelete} disabled={loading} className={styles.deleteBtn}>
        ลบ
      </button>
    </div>
  );
}
