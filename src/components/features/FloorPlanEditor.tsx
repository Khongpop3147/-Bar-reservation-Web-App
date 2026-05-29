"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { saveFloorPlan, createTableWithPosition, deleteTable } from "@/actions/table.actions";
import { saveStageConfig } from "@/actions/bar.actions";
import { formatPrice } from "@/utils/format";
import styles from "./FloorPlanEditor.module.css";

/* ── Types ── */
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
}

interface StageConfig {
  posX: number;
  posY: number;
  width: number;
  height: number;
}

interface Props {
  barId: string;
  barName: string;
  initialTables: TableItem[];
  initialStage: StageConfig | null;
}

type DragTarget =
  | { type: "table"; id: string; mode: "move" | "resize" }
  | { type: "stage"; mode: "move" | "resize" }
  | null;

/* ── Component ── */
export default function FloorPlanEditor({
  barId,
  barName,
  initialTables,
  initialStage,
}: Props) {
  const router = useRouter();
  const canvasRef = useRef<HTMLDivElement>(null);

  const [tables, setTables] = useState<TableItem[]>(initialTables);
  const [stage, setStage] = useState<StageConfig | null>(
    initialStage ?? { posX: 35, posY: 5, width: 30, height: 12 }
  );
  const [selected, setSelected] = useState<string | null>(null);
  const [dragTarget, setDragTarget] = useState<DragTarget>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [editForm, setEditForm] = useState<{
    seats: number;
    pricePerNight: number;
  } | null>(null);

  /* ── Helpers ── */
  const getCanvasPos = useCallback(
    (e: React.MouseEvent | MouseEvent) => {
      if (!canvasRef.current) return { x: 0, y: 0 };
      const rect = canvasRef.current.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * 100,
        y: ((e.clientY - rect.top) / rect.height) * 100,
      };
    },
    []
  );

  const getShape = (seats: number) => (seats <= 4 ? "circle" : "rectangle");
  const nextTableNumber = () => {
    const nums = tables.map((t) => t.tableNumber);
    let n = 1;
    while (nums.includes(n)) n++;
    return n;
  };

  /* ── Drag handlers ── */
  const handleMouseDown = useCallback(
    (
      e: React.MouseEvent,
      target: DragTarget,
      itemPos: { posX: number; posY: number }
    ) => {
      e.stopPropagation();
      e.preventDefault();
      const pos = getCanvasPos(e);
      setDragTarget(target);
      setDragOffset({ x: pos.x - itemPos.posX, y: pos.y - itemPos.posY });
      if (target?.type === "table") setSelected(target.id);
    },
    [getCanvasPos]
  );

  useEffect(() => {
    if (!dragTarget) return;

    const handleMove = (e: MouseEvent) => {
      const pos = getCanvasPos(e);

      if (dragTarget.type === "table") {
        setTables((prev) =>
          prev.map((t) => {
            if (t.id !== dragTarget.id) return t;
            if (dragTarget.mode === "move") {
              return {
                ...t,
                posX: Math.max(0, Math.min(100 - t.width, pos.x - dragOffset.x)),
                posY: Math.max(0, Math.min(100 - t.height, pos.y - dragOffset.y)),
              };
            } else {
              // resize
              return {
                ...t,
                width: Math.max(5, Math.min(40, pos.x - t.posX)),
                height: Math.max(5, Math.min(40, pos.y - t.posY)),
              };
            }
          })
        );
      } else if (dragTarget.type === "stage" && stage) {
        if (dragTarget.mode === "move") {
          setStage({
            ...stage,
            posX: Math.max(0, Math.min(100 - stage.width, pos.x - dragOffset.x)),
            posY: Math.max(0, Math.min(100 - stage.height, pos.y - dragOffset.y)),
          });
        } else {
          setStage({
            ...stage,
            width: Math.max(10, Math.min(60, pos.x - stage.posX)),
            height: Math.max(5, Math.min(40, pos.y - stage.posY)),
          });
        }
      }
      setDirty(true);
    };

    const handleUp = () => setDragTarget(null);

    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleUp);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleUp);
    };
  }, [dragTarget, dragOffset, stage, getCanvasPos]);

  /* ── Actions ── */
  async function handleAddTable() {
    const num = nextTableNumber();
    const result = await createTableWithPosition({
      barId,
      tableNumber: num,
      seats: 4,
      pricePerNight: 800,
      posX: 10 + (tables.length % 5) * 18,
      posY: 30 + Math.floor(tables.length / 5) * 20,
      width: 10,
      height: 10,
    });
    if (result.success && result.table) {
      setTables((prev) => [...prev, result.table!]);
      setSelected(result.table.id);
    }
  }

  async function handleDeleteTable(id: string) {
    if (!confirm("ยืนยันลบโต๊ะนี้?")) return;
    const result = await deleteTable(id);
    if (result.success) {
      setTables((prev) => prev.filter((t) => t.id !== id));
      setSelected(null);
      setEditForm(null);
    }
  }

  async function handleSave() {
    setSaving(true);
    const tablePositions = tables.map((t) => ({
      id: t.id,
      posX: Math.round(t.posX * 100) / 100,
      posY: Math.round(t.posY * 100) / 100,
      width: Math.round(t.width * 100) / 100,
      height: Math.round(t.height * 100) / 100,
    }));

    await saveFloorPlan(barId, tablePositions);
    if (stage) await saveStageConfig(barId, stage);
    setDirty(false);
    setSaving(false);
    router.refresh();
  }

  function handleSelectTable(id: string) {
    setSelected(id);
    const t = tables.find((t) => t.id === id);
    if (t) setEditForm({ seats: t.seats, pricePerNight: t.pricePerNight });
  }

  async function handleUpdateTableProps() {
    if (!selected || !editForm) return;
    setTables((prev) =>
      prev.map((t) =>
        t.id === selected
          ? { ...t, seats: editForm.seats, pricePerNight: editForm.pricePerNight }
          : t
      )
    );
    setDirty(true);
  }

  const selectedTable = tables.find((t) => t.id === selected);

  return (
    <div className={styles.editor}>
      {/* Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <h2 className={styles.toolbarTitle}>
            แผนผัง: <span className={styles.barNameText}>{barName}</span>
          </h2>
        </div>
        <div className={styles.toolbarRight}>
          <button onClick={handleAddTable} className={styles.addBtn} id="add-table-btn">
            ➕ เพิ่มโต๊ะ
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !dirty}
            className={styles.saveBtn}
            id="save-floor-plan"
          >
            {saving ? "กำลังบันทึก..." : "💾 บันทึกแผนผัง"}
          </button>
        </div>
      </div>

      <div className={styles.editorBody}>
        {/* Canvas */}
        <div
          ref={canvasRef}
          className={styles.canvas}
          onClick={() => { setSelected(null); setEditForm(null); }}
          id="floor-plan-canvas"
        >
          {/* Grid lines */}
          <div className={styles.gridOverlay} />

          {/* Stage */}
          {stage && (
            <div
              className={`${styles.stageElement} ${dragTarget?.type === "stage" ? styles.dragging : ""}`}
              style={{
                left: `${stage.posX}%`,
                top: `${stage.posY}%`,
                width: `${stage.width}%`,
                height: `${stage.height}%`,
              }}
              onMouseDown={(e) =>
                handleMouseDown(e, { type: "stage", mode: "move" }, stage)
              }
              onClick={(e) => e.stopPropagation()}
            >
              <span className={styles.stageLabel}>🎤 เวที</span>
              <div
                className={styles.resizeHandle}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  handleMouseDown(e, { type: "stage", mode: "resize" }, {
                    posX: stage.posX + stage.width,
                    posY: stage.posY + stage.height,
                  });
                }}
              />
            </div>
          )}

          {/* Tables */}
          {tables.map((table) => {
            const shape = getShape(table.seats);
            const isSelected = selected === table.id;

            return (
              <div
                key={table.id}
                className={`${styles.tableElement} ${styles[shape]} ${
                  isSelected ? styles.tableSelected : ""
                } ${dragTarget?.type === "table" && dragTarget.id === table.id ? styles.dragging : ""}`}
                style={{
                  left: `${table.posX}%`,
                  top: `${table.posY}%`,
                  width: `${table.width}%`,
                  height: `${table.height}%`,
                }}
                onMouseDown={(e) =>
                  handleMouseDown(e, { type: "table", id: table.id, mode: "move" }, table)
                }
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectTable(table.id);
                }}
              >
                <span className={styles.tableLabel}>{table.tableNumber}</span>
                <span className={styles.tableSeats}>{table.seats}p</span>

                {/* Resize handle */}
                {isSelected && (
                  <div
                    className={styles.resizeHandle}
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      handleMouseDown(
                        e,
                        { type: "table", id: table.id, mode: "resize" },
                        { posX: table.posX + table.width, posY: table.posY + table.height }
                      );
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Side Panel */}
        <div className={styles.sidePanel}>
          {selectedTable ? (
            <div className={styles.panelContent}>
              <h3 className={styles.panelTitle}>
                โต๊ะ {selectedTable.tableNumber}
              </h3>
              <div className={styles.panelShape}>
                {getShape(selectedTable.seats) === "circle" ? "⭕ วงกลม" : "⬜ สี่เหลี่ยม"}
                <span className={styles.shapeHint}>
                  (อัตโนมัติตามจำนวนที่นั่ง)
                </span>
              </div>

              <div className={styles.formGroup}>
                <label>จำนวนที่นั่ง</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={editForm?.seats ?? selectedTable.seats}
                  onChange={(e) =>
                    setEditForm((f) => ({
                      seats: parseInt(e.target.value) || 1,
                      pricePerNight: f?.pricePerNight ?? selectedTable.pricePerNight,
                    }))
                  }
                  onBlur={handleUpdateTableProps}
                  className={styles.formInput}
                />
                <span className={styles.formHint}>
                  ≤4 = วงกลม, &gt;4 = สี่เหลี่ยม
                </span>
              </div>

              <div className={styles.formGroup}>
                <label>ราคา/คืน (บาท)</label>
                <input
                  type="number"
                  min={0}
                  value={editForm?.pricePerNight ?? selectedTable.pricePerNight}
                  onChange={(e) =>
                    setEditForm((f) => ({
                      seats: f?.seats ?? selectedTable.seats,
                      pricePerNight: parseFloat(e.target.value) || 0,
                    }))
                  }
                  onBlur={handleUpdateTableProps}
                  className={styles.formInput}
                />
              </div>

              <div className={styles.panelInfo}>
                <p>📍 ตำแหน่ง: ({selectedTable.posX.toFixed(0)}%, {selectedTable.posY.toFixed(0)}%)</p>
                <p>📐 ขนาด: {selectedTable.width.toFixed(0)}% × {selectedTable.height.toFixed(0)}%</p>
              </div>

              <button
                onClick={() => handleDeleteTable(selectedTable.id)}
                className={styles.deleteBtn}
              >
                🗑️ ลบโต๊ะ
              </button>
            </div>
          ) : (
            <div className={styles.panelEmpty}>
              <div className={styles.panelEmptyIcon}>🪑</div>
              <p>คลิกโต๊ะเพื่อแก้ไข</p>
              <p className={styles.panelHint}>หรือกด "เพิ่มโต๊ะ" เพื่อเพิ่มใหม่</p>

              <div className={styles.legend}>
                <h4>สัญลักษณ์</h4>
                <div className={styles.legendItem}>
                  <span className={`${styles.legendDot} ${styles.legendCircle}`} />
                  โต๊ะเล็ก (≤4 คน)
                </div>
                <div className={styles.legendItem}>
                  <span className={`${styles.legendDot} ${styles.legendRect}`} />
                  โต๊ะใหญ่ (&gt;4 คน)
                </div>
                <div className={styles.legendItem}>
                  <span className={`${styles.legendDot} ${styles.legendStage}`} />
                  เวที
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
