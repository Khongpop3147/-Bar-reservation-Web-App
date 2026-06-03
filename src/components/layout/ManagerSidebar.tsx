"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./ManagerSidebar.module.css";

const navItems = [
  { href: "/manager", label: "Dashboard", icon: "📊" },
  { href: "/manager/tables", label: "จัดการโต๊ะ", icon: "🪑" },
  { href: "/manager/floor-plan", label: "จัดแผนผังร้าน", icon: "🗺️" },
  { href: "/manager/reservations", label: "จัดการการจอง", icon: "📋" },
];

interface Props {
  managedBars: { bar: { id: string; name: string } }[];
}

export default function ManagerSidebar({ managedBars }: Props) {
  const pathname = usePathname();

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarHeader}>
        <Link href="/" className={styles.logo}>
          <span className={styles.logoAccent}>BAR</span>BOOK
        </Link>
        <span className={styles.managerBadge}>Manager</span>
      </div>

      <div className={styles.managedBars}>
        <p className={styles.managedBarsTitle}>ร้านที่ดูแล</p>
        <div>
          {managedBars.map((mb) => (
            <span key={mb.bar.id} className={styles.barTag}>
              🍸 {mb.bar.name}
            </span>
          ))}
        </div>
      </div>

      <nav className={styles.nav}>
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`${styles.navItem} ${
              pathname === item.href ? styles.active : ""
            }`}
          >
            <span className={styles.navIcon}>{item.icon}</span>
            <span className={styles.navLabel}>{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className={styles.sidebarFooter}>
        <Link href="/" className={styles.backLink}>
          ← กลับหน้าหลัก
        </Link>
      </div>
    </aside>
  );
}
