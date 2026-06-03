import { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getBarById } from "@/actions/bar.actions";
import { getTablesWithAvailability } from "@/actions/table.actions";
import FloorPlanViewer from "@/components/features/FloorPlanViewer";
import { formatDate } from "@/utils/format";
import styles from "./tables.module.css";

type Props = {
  params: Promise<{ barId: string }>;
  searchParams: Promise<{ date?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { barId } = await params;
  const bar = await getBarById(barId);
  return {
    title: bar ? `เลือกโต๊ะ - ${bar.name}` : "เลือกโต๊ะ",
  };
}

export default async function TablesPage({ params, searchParams }: Props) {
  const { barId } = await params;
  const { date } = await searchParams;

  if (!date) {
    redirect(`/bars/${barId}`);
  }

  const [bar, tables] = await Promise.all([
    getBarById(barId),
    getTablesWithAvailability(barId, date),
  ]);

  if (!bar) {
    redirect("/");
  }

  return (
    <div className={styles.pageContainer}>
      <header className={styles.pageHeader}>
        <Link href={`/bars/${barId}`} className={styles.backLink}>
          ← กลับไปหน้าร้าน
        </Link>
        <div className={styles.headerInfo}>
          <h1 className={styles.barName}>{bar.name}</h1>
          <p className={styles.dateInfo}>
            📅 {formatDate(date)}
          </p>
        </div>
      </header>

      <FloorPlanViewer 
        barId={bar.id} 
        date={date} 
        tables={tables as any} 
        stage={bar.stageConfig as any} 
      />
    </div>
  );
}
