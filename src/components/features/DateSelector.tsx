"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./DateSelector.module.css";

interface DateSelectorProps {
  barId: string;
}

export default function DateSelector({ barId }: DateSelectorProps) {
  const router = useRouter();
  const [date, setDate] = useState("");

  const today = new Date().toISOString().split("T")[0];
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + 30);
  const max = maxDate.toISOString().split("T")[0];

  function handleSubmit() {
    if (date) {
      router.push(`/reserve/${barId}/tables?date=${date}`);
    }
  }

  return (
    <div className={styles.wrapper}>
      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        min={today}
        max={max}
        className={styles.dateInput}
        id="date-selector"
      />

      {date && (
        <p className={styles.selectedDate}>
          📅 {new Date(date + "T00:00:00").toLocaleDateString("th-TH", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      )}

      <button
        onClick={handleSubmit}
        disabled={!date}
        className={styles.submitBtn}
        id="view-tables-btn"
      >
        ดูโต๊ะว่าง
      </button>
    </div>
  );
}
