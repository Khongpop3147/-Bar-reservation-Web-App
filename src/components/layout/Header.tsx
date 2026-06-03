"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import styles from "./Header.module.css";

export default function Header() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActive = (path: string) => pathname === path;

  return (
    <header
      className={`${styles.header} ${scrolled ? styles.scrolled : ""}`}
      id="main-header"
    >
      <div className={styles.container}>
        <Link href="/" className={styles.logo}>
          <span className={styles.logoAccent}>BAR</span>BOOK
        </Link>

        <nav className={`${styles.nav} ${menuOpen ? styles.navOpen : ""}`}>
          <Link
            href="/"
            className={`${styles.navLink} ${
              isActive("/") ? styles.active : ""
            }`}
            onClick={() => setMenuOpen(false)}
          >
            หน้าหลัก
          </Link>

          {session?.user && (
            <Link
              href="/my-reservations"
              className={`${styles.navLink} ${
                isActive("/my-reservations") ? styles.active : ""
              }`}
              onClick={() => setMenuOpen(false)}
            >
              การจองของฉัน
            </Link>
          )}

          {session?.user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className={`${styles.navLink} ${
                pathname.startsWith("/admin") ? styles.active : ""
              }`}
              onClick={() => setMenuOpen(false)}
            >
              Admin
            </Link>
          )}

          {session?.user?.role === "BAR_MANAGER" && (
            <Link
              href="/manager"
              className={`${styles.navLink} ${
                pathname.startsWith("/manager") ? styles.active : ""
              }`}
              onClick={() => setMenuOpen(false)}
            >
              จัดการร้าน
            </Link>
          )}
        </nav>

        <div className={styles.authSection}>
          {session?.user ? (
            <div className={styles.userMenu}>
              <span className={styles.userName}>
                {session.user.name}
              </span>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className={styles.logoutBtn}
                id="logout-button"
              >
                ออกจากระบบ
              </button>
            </div>
          ) : (
            <div className={styles.authButtons}>
              <Link href="/login" className={styles.loginBtn}>
                เข้าสู่ระบบ
              </Link>
              <Link href="/register" className={styles.registerBtn}>
                สมัครสมาชิก
              </Link>
            </div>
          )}
        </div>

        <button
          className={`${styles.hamburger} ${menuOpen ? styles.hamburgerOpen : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          id="hamburger-menu"
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
