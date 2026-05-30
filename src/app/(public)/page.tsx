import Link from "next/link";
import { getAllBars, searchBars } from "@/actions/bar.actions";
import styles from "./page.module.css";
import CategoryFilter from "./CategoryFilter";
import BarCard from "./BarCard";

export const metadata = {
  title: "BARBOOK — ค้นหาร้าน & จองโต๊ะ",
  description: "ค้นหาและจองร้านเหล้าชั้นนำในกรุงเทพฯ เลือกร้าน เลือกวัน เลือกโต๊ะ จ่ายเงินออนไลน์",
};

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function HomePage({ searchParams }: Props) {
  const resolvedSearchParams = await searchParams;
  const q = typeof resolvedSearchParams.q === "string" ? resolvedSearchParams.q : undefined;
  
  const bars = q ? await searchBars(q) : await getAllBars();

  // Pick the first bar for hero or use a default
  const heroBar = bars.length > 0 ? bars[0] : null;

  return (
    <>
      {/* Hero Banner */}
      <section className={styles.heroBanner}>
        {heroBar && (
          <div
            className={styles.heroBg}
            style={{ backgroundImage: `url(${heroBar.imageUrl})` }}
          />
        )}
        <div className={styles.heroOverlay} />
        <div className={styles.heroText}>
          <h1 className={styles.heroTitle}>
            {heroBar ? heroBar.name.toUpperCase() : "BARBOOK"}
          </h1>
        </div>
      </section>

      {/* Search & Filters */}
      <section className={styles.searchSection}>
        <div className={styles.searchHeader}>
          <h2 className={styles.sectionTitle}>ค้นหาร้าน & จองโต๊ะ</h2>
          <form className={styles.searchForm} action="/" method="GET">
            <span className={styles.searchIcon}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/>
                <path d="m21 21-4.35-4.35"/>
              </svg>
            </span>
            <input
              name="q"
              type="text"
              placeholder="ค้นหาร้าน"
              className={styles.searchInput}
              defaultValue={q}
              id="search-bar"
            />
          </form>
        </div>

        <CategoryFilter />

        {q && (
          <div className={styles.searchResult}>
            <p>ผลการค้นหา &quot;{q}&quot; — พบ {bars.length} ร้าน</p>
            <Link href="/" className={styles.clearSearch}>ล้างการค้นหา</Link>
          </div>
        )}
      </section>

      {/* Bar Grid */}
      <section className={styles.barsSection}>
        {bars.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>🍸</div>
            <h3>ไม่พบร้านเหล้า</h3>
            <p>ลองค้นหาด้วยคำอื่น หรือดูร้านทั้งหมด</p>
          </div>
        ) : (
          <div className={`${styles.barsGrid} stagger-children`}>
            {bars.map((bar) => (
              <BarCard key={bar.id} bar={bar} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
