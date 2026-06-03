import { Metadata } from "next";
import { getAllReservationsAdmin } from "@/actions/reservation.actions";
import { getAllBarsAdmin } from "@/actions/bar.actions";
import { formatShortDate, formatPrice, getStatusLabel, getPaymentStatusLabel } from "@/utils/format";
import Badge from "@/components/ui/Badge";
import ReservationActions from "@/components/features/ReservationActions";
import styles from "./admin-reservations.module.css";

export const metadata: Metadata = { title: "จัดการการจอง" };

type Props = {
  searchParams: Promise<{ status?: string; barId?: string; date?: string }>;
};

export default async function AdminReservationsPage({ searchParams }: Props) {
  const filters = await searchParams;
  const [reservations, bars] = await Promise.all([
    getAllReservationsAdmin(filters),
    getAllBarsAdmin(),
  ]);

  return (
    <div>
      <h1 className={styles.pageTitle}>จัดการการจอง</h1>

      {/* Filters */}
      <form className={styles.filters} method="GET">
        <select name="status" defaultValue={filters.status || ""} className={styles.filterSelect}>
          <option value="">สถานะทั้งหมด</option>
          <option value="PENDING">รอยืนยัน</option>
          <option value="CONFIRMED">ยืนยันแล้ว</option>
          <option value="CANCELLED">ยกเลิกแล้ว</option>
        </select>
        <select name="barId" defaultValue={filters.barId || ""} className={styles.filterSelect}>
          <option value="">ร้านทั้งหมด</option>
          {bars.map((bar) => (
            <option key={bar.id} value={bar.id}>{bar.name}</option>
          ))}
        </select>
        <input type="date" name="date" defaultValue={filters.date || ""} className={styles.filterInput} />
        <button type="submit" className={styles.filterBtn}>กรอง</button>
      </form>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ลูกค้า</th>
              <th>อีเมล</th>
              <th>ร้าน</th>
              <th>โต๊ะ</th>
              <th>วันที่</th>
              <th>ราคา</th>
              <th>สถานะ</th>
              <th>การชำระ</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {reservations.map((res) => {
              const statusVariant =
                res.status === "CONFIRMED" ? "success" :
                res.status === "CANCELLED" ? "danger" : "warning";
              return (
                <tr key={res.id}>
                  <td>{res.user.name}</td>
                  <td className={styles.emailCell}>{res.user.email}</td>
                  <td>{res.table.bar.name}</td>
                  <td>โต๊ะ {res.table.tableNumber}</td>
                  <td>{formatShortDate(res.reserveDate)}</td>
                  <td>{formatPrice(res.totalPrice)}</td>
                  <td><Badge variant={statusVariant}>{getStatusLabel(res.status)}</Badge></td>
                  <td>{res.payment ? getPaymentStatusLabel(res.payment.status) : "-"}</td>
                  <td><ReservationActions reservationId={res.id} currentStatus={res.status} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {reservations.length === 0 && (
        <p className={styles.emptyText}>ไม่พบการจอง</p>
      )}
    </div>
  );
}
