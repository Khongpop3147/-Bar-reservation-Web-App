"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cancelReservation } from "@/actions/reservation.actions";
import styles from "./CancelButton.module.css";

export default function CancelButton({ reservationId }: { reservationId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState(false);

  async function handleCancel() {
    setLoading(true);
    const result = await cancelReservation(reservationId);
    if (result.success) {
      router.refresh();
    } else {
      alert(result.error);
    }
    setLoading(false);
    setConfirming(false);
  }

  if (confirming) {
    return (
      <div className={styles.confirmGroup}>
        <span className={styles.confirmText}>ยืนยัน?</span>
        <button onClick={handleCancel} disabled={loading} className={styles.confirmBtn}>
          {loading ? "..." : "ใช่"}
        </button>
        <button onClick={() => setConfirming(false)} className={styles.cancelConfirm}>
          ไม่
        </button>
      </div>
    );
  }

  return (
    <button onClick={() => setConfirming(true)} className={styles.cancelBtn}>
      ยกเลิก
    </button>
  );
}
