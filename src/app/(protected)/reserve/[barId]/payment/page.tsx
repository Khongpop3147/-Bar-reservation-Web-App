"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { getBarById } from "@/actions/bar.actions";
import { getTablesWithAvailability } from "@/actions/table.actions";
import { createReservation } from "@/actions/reservation.actions";
import { processPayment } from "@/actions/payment.actions";
import { formatDate, formatPrice } from "@/utils/format";
import styles from "./payment.module.css";

type BarTable = {
  id: string;
  tableNumber: number;
  seats: number;
  pricePerNight: number;
  isAvailable: boolean;
};

type Bar = {
  id: string;
  name: string;
  imageUrl: string;
  location: string;
};

export default function PaymentPage({ params }: { params: Promise<{ barId: string }> }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const date = searchParams.get("date") || "";
  const tableId = searchParams.get("tableId") || "";

  const [bar, setBar] = useState<Bar | null>(null);
  const [table, setTable] = useState<BarTable | null>(null);
  const [reservationId, setReservationId] = useState("");
  const [method, setMethod] = useState<"CREDIT_CARD" | "PROMPTPAY" | "CASH">("CREDIT_CARD");
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function init() {
      try {
        const { barId } = await params;
        const barData = await getBarById(barId);
        if (!barData) return router.push("/");
        setBar(barData);

        const tables = await getTablesWithAvailability(barId, date);
        const found = tables.find((t) => t.id === tableId);
        if (!found || !found.isAvailable) return router.push(`/bars/${barId}`);
        setTable(found);

        // Create pending reservation
        const result = await createReservation(tableId, date);
        if (result.success && result.reservationId) {
          setReservationId(result.reservationId);
        } else {
          setError(result.error || "ไม่สามารถสร้างการจองได้");
        }
      } catch {
        setError("เกิดข้อผิดพลาด กรุณาลองใหม่");
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  async function handlePayment() {
    if (!reservationId) return;
    setPaying(true);
    setError("");

    const result = await processPayment(reservationId, method);
    if (result.success) {
      setSuccess(true);
    } else {
      setError(result.error || "การชำระเงินล้มเหลว");
    }
    setPaying(false);
  }

  if (loading) {
    return (
      <div className={styles.loadingState}>
        <div className={styles.spinner} />
        <p>กำลังเตรียมการจอง...</p>
      </div>
    );
  }

  if (success) {
    return (
      <div className={styles.successScreen}>
        <div className={styles.successIcon}>✅</div>
        <h2 className={styles.successTitle}>จองสำเร็จ!</h2>
        <p className={styles.successSubtitle}>
          การจองของคุณได้รับการยืนยันแล้ว
        </p>
        <div className={styles.successDetails}>
          <p>🍸 {bar?.name}</p>
          <p>📅 {formatDate(date)}</p>
          <p>🪑 โต๊ะ {table?.tableNumber} ({table?.seats} ที่นั่ง)</p>
          <p>💰 {table ? formatPrice(table.pricePerNight) : ""}</p>
        </div>
        <Link href="/my-reservations" className={styles.successBtn}>
          ดูการจองของฉัน
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.pageTitle}>ชำระเงิน</h1>

      {error && (
        <div className={styles.errorMessage}>⚠️ {error}</div>
      )}

      {/* Summary */}
      <div className={styles.summaryCard}>
        <h3 className={styles.summaryTitle}>สรุปการจอง</h3>
        <div className={styles.summaryRow}>
          <span>ร้าน</span>
          <span>{bar?.name}</span>
        </div>
        <div className={styles.summaryRow}>
          <span>วันที่</span>
          <span>{formatDate(date)}</span>
        </div>
        <div className={styles.summaryRow}>
          <span>โต๊ะ</span>
          <span>โต๊ะ {table?.tableNumber} ({table?.seats} ที่นั่ง)</span>
        </div>
        <div className={`${styles.summaryRow} ${styles.totalRow}`}>
          <span>ยอดชำระ</span>
          <span className={styles.totalPrice}>
            {table ? formatPrice(table.pricePerNight) : ""}
          </span>
        </div>
      </div>

      {/* Payment Method */}
      <div className={styles.methodsSection}>
        <h3 className={styles.methodsTitle}>วิธีชำระเงิน</h3>
        <div className={styles.methods}>
          {([
            { value: "CREDIT_CARD", label: "💳 บัตรเครดิต", desc: "Visa, Mastercard" },
            { value: "PROMPTPAY", label: "📱 พร้อมเพย์", desc: "สแกน QR Code" },
            { value: "CASH", label: "💵 เงินสด", desc: "ชำระที่ร้าน" },
          ] as const).map((m) => (
            <label
              key={m.value}
              className={`${styles.methodCard} ${
                method === m.value ? styles.methodActive : ""
              }`}
            >
              <input
                type="radio"
                name="method"
                value={m.value}
                checked={method === m.value}
                onChange={() => setMethod(m.value)}
                className={styles.radioInput}
              />
              <span className={styles.methodLabel}>{m.label}</span>
              <span className={styles.methodDesc}>{m.desc}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Mock Form */}
      {method === "CREDIT_CARD" && (
        <div className={styles.cardForm}>
          <input placeholder="หมายเลขบัตร" className={styles.formInput} defaultValue="4242 4242 4242 4242" />
          <div className={styles.cardFormRow}>
            <input placeholder="MM/YY" className={styles.formInput} defaultValue="12/28" />
            <input placeholder="CVV" className={styles.formInput} defaultValue="123" />
          </div>
        </div>
      )}

      {method === "PROMPTPAY" && (
        <div className={styles.qrSection}>
          <div className={styles.qrPlaceholder}>📱 QR Code</div>
          <p className={styles.qrText}>สแกน QR Code เพื่อชำระเงิน</p>
        </div>
      )}

      {method === "CASH" && (
        <div className={styles.cashSection}>
          <p>💵 ชำระเงินสดที่เคาน์เตอร์ร้านในวันที่จอง</p>
        </div>
      )}

      <button
        onClick={handlePayment}
        disabled={paying || !reservationId}
        className={styles.payBtn}
        id="confirm-payment"
      >
        {paying ? (
          <>
            <span className={styles.btnSpinner} />
            กำลังดำเนินการ...
          </>
        ) : (
          `ยืนยันชำระเงิน ${table ? formatPrice(table.pricePerNight) : ""}`
        )}
      </button>
    </div>
  );
}
