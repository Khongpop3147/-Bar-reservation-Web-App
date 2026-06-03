import Link from "next/link";
import { getAllBars, searchBars } from "@/actions/bar.actions";
import { formatPrice } from "@/utils/format";
import styles from "./page.module.css";

export const metadata = {
  title: "BARBOOK — จองร้านเหล้าออนไลน์",
  description: "ค้นหาและจองร้านเหล้าชั้นนำในกรุงเทพฯ เลือกร้าน เลือกวัน เลือกโต๊ะ จ่ายเงินออนไลน์",
};

type Props = {
  searchParams: Promise<{ q?: string }>;
};

export default async function HomePage({ searchParams }: Props) {
  const { q } = await searchParams;
  const bars = q ? await searchBars(q) : await getAllBars();

  return (
    <>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>
            ค้นหา<span className={styles.gradientText}>ร้านเหล้า</span>ชั้นนำ
          </h1>
          <p className={styles.heroSubtitle}>
            จองโต๊ะร้านเหล้าที่ดีที่สุดในกรุงเทพฯ ง่ายๆ ในไม่กี่คลิก
          </p>

          {/* Search */}
          <form className={styles.searchWrapper} action="/" method="GET">
            <span className={styles.searchIcon}>🔍</span>
            <input
              name="q"
              type="text"
              placeholder="ค้นหาร้าน หรือ สถานที่..."
              className={styles.searchInput}
              defaultValue={q}
              id="search-bar"
            />
            <button type="submit" className={styles.searchBtn}>
              ค้นหา
            </button>
          </form>
        </div>

        {/* Decorative elements */}
        <div className={styles.heroGlow} />
      </section>

      {/* Bar Listing */}
      <section className={styles.barsSection}>
        <div className={styles.container}>
          {q && (
            <div className={styles.searchResult}>
              <p>ผลการค้นหา &quot;{q}&quot; — พบ {bars.length} ร้าน</p>
              <Link href="/" className={styles.clearSearch}>ล้างการค้นหา</Link>
            </div>
          )}

          {bars.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>🍸</div>
              <h3>ไม่พบร้านเหล้า</h3>
              <p>ลองค้นหาด้วยคำอื่น หรือดูร้านทั้งหมด</p>
            </div>
          ) : (
            <div className={`${styles.barsGrid} stagger-children`}>
              {bars.map((bar) => (
                <Link
                  key={bar.id}
                  href={`/bars/${bar.id}`}
                  className={styles.barCard}
                  id={`bar-card-${bar.id}`}
                >
                  <div className={styles.barCardImage}>
                    <div
                      className={styles.barImage}
                      style={{
                        backgroundImage: `url(${bar.imageUrl})`,
                        backgroundColor: "var(--bg-tertiary)",
                      }}
                    />
                    <div className={styles.barCardOverlay} />
                    <div className={styles.barBadge}>
                      {bar._count.tables} โต๊ะ
                    </div>
                  </div>

                  <div className={styles.barCardContent}>
                    <h3 className={styles.barName}>{bar.name}</h3>
                    <div className={styles.barMeta}>
                      <span className={styles.barMetaItem}>
                        📍 {bar.location}
                      </span>
                      <span className={styles.barMetaItem}>
                        🕐 {bar.openTime} - {bar.closeTime}
                      </span>
                    </div>
                    <p className={styles.barDesc}>
                      {bar.description.length > 100
                        ? bar.description.slice(0, 100) + "..."
                        : bar.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
