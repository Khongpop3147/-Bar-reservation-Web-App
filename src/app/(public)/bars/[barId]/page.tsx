import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getBarById } from "@/actions/bar.actions";
import DateSelector from "@/components/features/DateSelector";
import styles from "./page.module.css";

type Props = {
  params: Promise<{ barId: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { barId } = await params;
  const bar = await getBarById(barId);
  return {
    title: bar?.name ?? "ร้าน",
    description: bar?.description,
  };
}

export default async function BarDetailPage({ params }: Props) {
  const { barId } = await params;
  const bar = await getBarById(barId);

  if (!bar) notFound();

  const minSeats = bar.tables.length > 0 ? Math.min(...bar.tables.map((t) => t.seats)) : 0;
  const maxSeats = bar.tables.length > 0 ? Math.max(...bar.tables.map((t) => t.seats)) : 0;
  const minPrice = bar.tables.length > 0 ? Math.min(...bar.tables.map((t) => t.pricePerNight)) : 0;

  return (
    <>
      {/* Hero Image */}
      <div className={styles.heroImage}>
        <div
          className={styles.heroBackground}
          style={{
            backgroundImage: `url(${bar.imageUrl})`,
            backgroundColor: "var(--bg-tertiary)",
          }}
        />
        <div className={styles.heroOverlay} />
        <div className={styles.heroContent}>
          <Link href="/" className={styles.backLink}>← กลับหน้าหลัก</Link>
          <h1 className={styles.barName}>{bar.name}</h1>
          <div className={styles.barMetaRow}>
            <span>📍 {bar.location}</span>
            <span>🕐 {bar.openTime} - {bar.closeTime}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className={styles.content}>
        <div className={styles.mainContent}>
          {/* Description */}
          <section className={`${styles.section} animate-fade-in-up`}>
            <h2 className={styles.sectionTitle}>เกี่ยวกับร้าน</h2>
            <p className={styles.description}>{bar.description}</p>
          </section>

          {/* Stats */}
          <section className={`${styles.statsGrid} animate-fade-in-up`}>
            <div className={styles.statCard}>
              <span className={styles.statIcon}>🪑</span>
              <span className={styles.statValue}>{bar.tables.length}</span>
              <span className={styles.statLabel}>โต๊ะ</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statIcon}>👥</span>
              <span className={styles.statValue}>{minSeats}-{maxSeats}</span>
              <span className={styles.statLabel}>ที่นั่ง</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statIcon}>💰</span>
              <span className={styles.statValue}>฿{minPrice.toLocaleString()}</span>
              <span className={styles.statLabel}>เริ่มต้น</span>
            </div>
          </section>
        </div>

        {/* Date Selector Sidebar */}
        <aside className={`${styles.sidebar} animate-fade-in-up`}>
          <div className={styles.dateCard}>
            <h3 className={styles.dateCardTitle}>จองโต๊ะ</h3>
            <p className={styles.dateCardSubtitle}>เลือกวันที่ต้องการจอง</p>
            <DateSelector barId={bar.id} />
          </div>
        </aside>
      </div>
    </>
  );
}
