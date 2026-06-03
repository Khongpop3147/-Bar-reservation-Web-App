"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/utils/format";
import styles from "./FloorPlanViewer.module.css";

interface TableItem {
  id: string;
  tableNumber: number;
  seats: number;
  pricePerNight: number;
  posX: number;
  posY: number;
  width: number;
  height: number;
  isActive: boolean;
  isAvailable?: boolean;
}

interface StageConfig {
  posX: number;
  posY: number;
  width: number;
  height: number;
}

interface Props {
  barId: string;
  date: string;
  tables: TableItem[];
  stage: StageConfig | null;
}

export default function FloorPlanViewer({ barId, date, tables, stage }: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<TableItem | null>(null);

  const getShape = (seats: number) => (seats <= 4 ? "circle" : "rectangle");

  function handleSelectTable(table: TableItem) {
    if (table.isAvailable) {
      setSelected(table);
    }
  }

  function handleProceed() {
    if (!selected) return;
    router.push(`/reserve/${barId}/payment?date=${date}&tableId=${selected.id}`);
  }

  return (
    <div className={styles.viewerContainer}>
      {/* Canvas Area */}
      <div className={styles.canvasArea}>
        <div className={styles.canvas}>
          {/* Grid lines */}
          <div className={styles.gridOverlay} />

          {/* Stage */}
          {stage && (
            <div
              className={styles.stageElement}
              style={{
                left: `${stage.posX}%`,
                top: `${stage.posY}%`,
                width: `${stage.width}%`,
                height: `${stage.height}%`,
              }}
            >
              <span className={styles.stageLabel}>🎤 เวที</span>
            </div>
          )}

          {/* Tables */}
          {tables.map((table) => {
            const shape = getShape(table.seats);
            const isSelected = selected?.id === table.id;
            const isAvailable = table.isAvailable;

            return (
              <div
                key={table.id}
                className={`
                  ${styles.tableElement} 
                  ${styles[shape]} 
                  ${isSelected ? styles.tableSelected : ""} 
                  ${isAvailable ? styles.tableAvailable : styles.tableReserved}
                `}
                style={{
                  left: `${table.posX}%`,
                  top: `${table.posY}%`,
                  width: `${table.width}%`,
                  height: `${table.height}%`,
                }}
                onClick={() => handleSelectTable(table)}
                title={isAvailable ? `โต๊ะ ${table.tableNumber} - ${table.seats} ที่นั่ง (${formatPrice(table.pricePerNight)})` : `โต๊ะ ${table.tableNumber} - ไม่ว่าง`}
              >
                <span className={styles.tableLabel}>{table.tableNumber}</span>
                <span className={styles.tableSeats}>{table.seats}p</span>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className={styles.legend}>
          <div className={styles.legendItem}>
            <span className={`${styles.legendDot} ${styles.dotAvailable}`} />
            ว่าง (คลิกเพื่อเลือก)
          </div>
          <div className={styles.legendItem}>
            <span className={`${styles.legendDot} ${styles.dotReserved}`} />
            ไม่ว่าง
          </div>
          <div className={styles.legendItem}>
            <span className={`${styles.legendDot} ${styles.dotSelected}`} />
            เลือกอยู่
          </div>
        </div>
      </div>

      {/* Side Panel for Selection Detail */}
      <div className={styles.sidePanel}>
        {selected ? (
          <div className={styles.panelContent}>
            <h3 className={styles.panelTitle}>
              โต๊ะ {selected.tableNumber}
            </h3>
            
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>👥 จำนวนที่นั่ง</span>
              <span className={styles.detailValue}>{selected.seats} คน</span>
            </div>
            
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>💰 ราคา/คืน</span>
              <span className={styles.detailValue}>{formatPrice(selected.pricePerNight)}</span>
            </div>

            <button
              onClick={handleProceed}
              className={styles.proceedBtn}
              id={`proceed-table-${selected.tableNumber}`}
            >
              จองโต๊ะนี้
            </button>
          </div>
        ) : (
          <div className={styles.panelEmpty}>
            <div className={styles.panelEmptyIcon}>👆</div>
            <p className={styles.panelEmptyText}>คลิกเลือกโต๊ะที่ต้องการในแผนผัง</p>
          </div>
        )}
      </div>
    </div>
  );
}
