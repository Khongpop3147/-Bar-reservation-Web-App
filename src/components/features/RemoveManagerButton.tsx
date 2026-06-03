"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { removeManagerFromBar } from "@/actions/admin-manager.actions";
import styles from "./RemoveManagerButton.module.css";

interface Props {
  userId: string;
  barId: string;
  userName: string;
  barName: string;
}

export default function RemoveManagerButton({ userId, barId, userName, barName }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleRemove() {
    if (!confirm(`ยืนยันลบ "${userName}" ออกจากร้าน "${barName}"?`)) return;

    setLoading(true);

    const formData = new FormData();
    formData.append("userId", userId);
    formData.append("barId", barId);

    const result = await removeManagerFromBar(formData);

    if (result.success) {
      router.refresh();
    } else {
      alert(result.error || "เกิดข้อผิดพลาด");
    }

    setLoading(false);
  }

  return (
    <button
      onClick={handleRemove}
      disabled={loading}
      className={styles.removeBtn}
    >
      {loading ? "กำลังลบ..." : "ลบ"}
    </button>
  );
}
