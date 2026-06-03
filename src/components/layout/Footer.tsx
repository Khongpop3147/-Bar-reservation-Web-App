import Link from "next/link";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.brand}>
          <Link href="/" className={styles.logo}>
            <span className={styles.logoAccent}>BAR</span>BOOK
          </Link>
          <p className={styles.tagline}>
            จองร้านเหล้าชั้นนำ ง่ายๆ ในไม่กี่คลิก
          </p>
        </div>

        <div className={styles.links}>
          <h4 className={styles.linksTitle}>ลิงก์</h4>
          <Link href="/" className={styles.link}>หน้าหลัก</Link>
          <Link href="/login" className={styles.link}>เข้าสู่ระบบ</Link>
          <Link href="/register" className={styles.link}>สมัครสมาชิก</Link>
        </div>

        <div className={styles.links}>
          <h4 className={styles.linksTitle}>ติดต่อ</h4>
          <span className={styles.link}>📧 contact@barbook.com</span>
          <span className={styles.link}>📞 02-xxx-xxxx</span>
          <span className={styles.link}>📍 กรุงเทพมหานคร</span>
        </div>

        <div className={styles.bottom}>
          <p className={styles.copyright}>
            © {new Date().getFullYear()} BARBOOK. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
