"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { confirmReservation, cancelReservation } from "@/actions/reservation.actions";
import styles from "./ReservationActions.module.css";

interface Props {
  reservationId: string;
  currentStatus: string;
}

export default function ReservationActions({ reservationId, currentStatus }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleConfirm() {
    setLoading(true);
    await confirmReservation(reservationId);
    router.refresh();
    setLoading(false);
  }

  async function handleCancel() {
    if (!confirm("ยืนยันยกเลิกการจอง?")) return;
    setLoading(true);
    await cancelReservation(reservationId);
    router.refresh();
    setLoading(false);
  }

  if (currentStatus === "CANCELLED") return <span className={styles.muted}>-</span>;

  return (
    <div className={styles.actions}>
      {currentStatus === "PENDING" && (
        <button onClick={handleConfirm} disabled={loading} className={styles.confirmBtn}>
          ยืนยัน
        </button>
      )}
      <button onClick={handleCancel} disabled={loading} className={styles.cancelBtn}>
        ยกเลิก
      </button>
    </div>
  );
}
