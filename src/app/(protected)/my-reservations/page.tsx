import { Metadata } from "next";
import Link from "next/link";
import { getMyReservations } from "@/actions/reservation.actions";
import { formatDate, formatPrice, getStatusLabel, getPaymentStatusLabel } from "@/utils/format";
import CancelButton from "@/components/features/CancelButton";
import Badge from "@/components/ui/Badge";
import styles from "./my-reservations.module.css";

export const metadata: Metadata = {
  title: "การจองของฉัน",
};

export default async function MyReservationsPage() {
  const reservations = await getMyReservations();

  return (
    <div className={styles.container}>
      <h1 className={styles.pageTitle}>การจองของฉัน</h1>

      {reservations.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>📋</div>
          <h3>ยังไม่มีการจอง</h3>
          <p>เริ่มต้นจองร้านเหล้าที่คุณชื่นชอบ</p>
          <Link href="/" className={styles.browseBtn}>เลือกร้านเหล้า</Link>
        </div>
      ) : (
        <div className={styles.list}>
          {reservations.map((res) => {
            const isPast = new Date(res.reserveDate) < new Date();
            const canCancel = !isPast && res.status !== "CANCELLED";
            const statusVariant =
              res.status === "CONFIRMED" ? "success" :
              res.status === "CANCELLED" ? "danger" : "warning";

            return (
              <div key={res.id} className={`${styles.card} animate-fade-in-up`}>
                <div className={styles.cardImage}>
                  <div
                    className={styles.thumb}
                    style={{
                      backgroundImage: `url(${res.table.bar.imageUrl})`,
                      backgroundColor: "var(--bg-tertiary)",
                    }}
                  />
                </div>

                <div className={styles.cardInfo}>
                  <h3 className={styles.barName}>{res.table.bar.name}</h3>
                  <div className={styles.details}>
                    <span>📅 {formatDate(res.reserveDate)}</span>
                    <span>🪑 โต๊ะ {res.table.tableNumber} ({res.table.seats} ที่นั่ง)</span>
                    <span>📍 {res.table.bar.location}</span>
                  </div>
                </div>

                <div className={styles.cardStatus}>
                  <Badge variant={statusVariant} size="md">
                    {getStatusLabel(res.status)}
                  </Badge>
                  {res.payment && (
                    <span className={styles.paymentStatus}>
                      {getPaymentStatusLabel(res.payment.status)}
                    </span>
                  )}
                </div>

                <div className={styles.cardPrice}>
                  <span className={styles.price}>{formatPrice(res.totalPrice)}</span>
                </div>

                <div className={styles.cardActions}>
                  {canCancel && <CancelButton reservationId={res.id} />}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
