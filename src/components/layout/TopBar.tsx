"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState, useRef, useEffect } from "react";
import styles from "./TopBar.module.css";

export default function TopBar() {
  const { data: session, status } = useSession();
  const [lang, setLang] = useState<"th" | "en">("th");
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className={styles.topBar} id="top-bar">
      <div className={styles.langSwitcher}>
        <button
          className={`${styles.langBtn} ${lang === "en" ? styles.langActive : ""}`}
          onClick={() => setLang("en")}
        >
          English
        </button>
        <span className={styles.langDivider}>|</span>
        <button
          className={`${styles.langBtn} ${lang === "th" ? styles.langActive : ""}`}
          onClick={() => setLang("th")}
        >
          ไทย
        </button>
      </div>

      <div className={styles.profileArea} ref={menuRef}>
        {status === "loading" ? (
          // Loading skeleton to prevent flash
          <div className={styles.avatarSkeleton} />
        ) : session?.user ? (
          // Logged In State
          <>
            <button
              className={styles.avatar}
              onClick={() => setShowMenu(!showMenu)}
              id="profile-button"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
              </svg>
            </button>
            {showMenu && (
              <div className={styles.dropdown}>
                <div className={styles.dropdownName}>{session.user.name}</div>
                <Link href="/my-reservations" className={styles.dropdownItem} onClick={() => setShowMenu(false)}>
                  การจองของฉัน
                </Link>
                {session.user.role === "ADMIN" && (
                  <Link href="/admin" className={styles.dropdownItem} onClick={() => setShowMenu(false)}>
                    Admin Panel
                  </Link>
                )}
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className={styles.dropdownItem}
                  id="logout-button"
                >
                  ออกจากระบบ
                </button>
              </div>
            )}
          </>
        ) : (
          // Not Logged In State
          <Link href="/login" className={styles.loginBtn} id="login-button">
            เข้าสู่ระบบ
          </Link>
        )}
      </div>
    </div>
  );
}
