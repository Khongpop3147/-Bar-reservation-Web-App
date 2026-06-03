"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Sidebar.module.css";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: "📊" },
  { href: "/admin/bars", label: "จัดการร้าน", icon: "🍸" },
  { href: "/admin/tables", label: "จัดการโต๊ะ", icon: "🪑" },
  { href: "/admin/floor-plan", label: "จัดแผนผังร้าน", icon: "🗺️" },
  { href: "/admin/reservations", label: "จัดการการจอง", icon: "📋" },
  { href: "/admin/managers", label: "จัดการ Managers", icon: "👤", adminOnly: true },
];

export default function Sidebar({ userRole }: { userRole?: string }) {
  const pathname = usePathname();

  const filteredNavItems = navItems.filter(item => 
    !item.adminOnly || userRole === "ADMIN"
  );

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarHeader}>
        <Link href="/" className={styles.logo}>
          <span className={styles.logoAccent}>BAR</span>BOOK
        </Link>
        <span className={styles.adminBadge}>
          {userRole === "BAR_MANAGER" ? "Manager" : "Admin"}
        </span>
      </div>

      <nav className={styles.nav}>
        {filteredNavItems.map((item) => (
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
