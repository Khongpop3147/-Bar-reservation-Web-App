"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./page.module.css";

type BarCardProps = {
  bar: {
    id: string;
    name: string;
    imageUrl: string;
    openTime: string;
    closeTime: string;
    location: string;
    _count: { tables: number };
  };
};

export default function BarCard({ bar }: BarCardProps) {
  const [fav, setFav] = useState(false);

  return (
    <Link
      href={`/bars/${bar.id}`}
      className={styles.barCard}
      id={`bar-card-${bar.id}`}
    >
      {/* Card Image */}
      <div className={styles.cardImageWrap}>
        <div
          className={styles.cardImage}
          style={{
            backgroundImage: `url(${bar.imageUrl})`,
            backgroundColor: "#141414",
          }}
        />
        <div className={styles.cardImageOverlay} />

        {/* Badges */}
        <span className={styles.bookableBadge}>จองได้</span>
        <button
          className={`${styles.favBtn} ${fav ? styles.favActive : ""}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setFav(!fav);
          }}
          aria-label="เพิ่มรายการโปรด"
        >
          ★
        </button>
      </div>

      {/* Card Info */}
      <div className={styles.cardInfo}>
        <h3 className={styles.barName}>{bar.name.toUpperCase()}</h3>

        <div className={styles.barDetails}>
          <span className={styles.starRating}>★</span>
          <span className={styles.detailText}>ยังไม่มีคะแนน</span>
          <span className={styles.detailDot}>·</span>
          <span className={styles.detailText}>
            {bar.openTime} - {bar.closeTime}
          </span>
        </div>

        <div className={styles.barTags}>
          <span className={styles.tag}>บาร์</span>
          <span className={styles.tag}>แจ๊ส</span>
          <span className={styles.tag}>ค็อกเทล</span>
          <span className={styles.tag}>คลับ</span>
          <span className={styles.tag}>อื่นๆ</span>
        </div>
      </div>
    </Link>
  );
}
