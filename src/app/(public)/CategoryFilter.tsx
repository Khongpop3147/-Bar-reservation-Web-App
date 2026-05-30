"use client";

import { useState } from "react";
import styles from "./page.module.css";

const categories = [
  { key: "trending", label: "มาแรง", icon: "🔥" },
  { key: "favorite", label: "ร้านโปรด", icon: "❤️" },
  { key: "foryou", label: "สำหรับคุณ", icon: "" },
  { key: "all", label: "ทั้งหมด", icon: "" },
  { key: "bar", label: "บาร์", icon: "" },
  { key: "jazz", label: "แจ๊ส", icon: "" },
  { key: "cocktail", label: "ค็อกเทล", icon: "" },
  { key: "club", label: "คลับ", icon: "" },
  { key: "8bit", label: "8บิต", icon: "" },
  { key: "90s", label: "90s", icon: "" },
  { key: "lounge", label: "เลานจ์", icon: "" },
  { key: "rooftop", label: "คลับ", icon: "" },
  { key: "popular", label: "บ่อเที่ยงดัง", icon: "" },
  { key: "mod4", label: "ม็อด 4", icon: "" },
  { key: "nimman", label: "นิมมาน", icon: "" },
];

export default function CategoryFilter() {
  const [active, setActive] = useState("all");

  return (
    <div className={styles.categoryBar}>
      {categories.map((cat) => (
        <button
          key={cat.key}
          className={`${styles.catBtn} ${active === cat.key ? styles.catActive : ""}`}
          onClick={() => setActive(cat.key)}
        >
          {cat.icon && <span className={styles.catIcon}>{cat.icon}</span>}
          {cat.label}
        </button>
      ))}
    </div>
  );
}
