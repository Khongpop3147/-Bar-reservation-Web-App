/**
 * Formatting utility functions
 */

/**
 * Format price in Thai Baht
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

/**
 * Format date to Thai locale string
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("th-TH", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Format date for input fields (YYYY-MM-DD)
 */
export function formatDateForInput(date: Date): string {
  return date.toISOString().split("T")[0];
}

/**
 * Format short date (DD MMM YYYY)
 */
export function formatShortDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("th-TH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Format time (HH:mm)
 */
export function formatTime(time: string): string {
  return time;
}

/**
 * Get today's date as a Date object (start of day)
 */
export function getToday(): Date {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now;
}

/**
 * Check if a date is in the past
 */
export function isPastDate(date: Date | string): boolean {
  const d = typeof date === "string" ? new Date(date) : date;
  return d < getToday();
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}

/**
 * Get reservation status label in Thai
 */
export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    PENDING: "รอยืนยัน",
    CONFIRMED: "ยืนยันแล้ว",
    CANCELLED: "ยกเลิกแล้ว",
  };
  return labels[status] || status;
}

/**
 * Get payment status label in Thai
 */
export function getPaymentStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    PENDING: "รอชำระ",
    COMPLETED: "ชำระแล้ว",
    FAILED: "ล้มเหลว",
    REFUNDED: "คืนเงินแล้ว",
  };
  return labels[status] || status;
}

/**
 * Get payment method label in Thai
 */
export function getPaymentMethodLabel(method: string): string {
  const labels: Record<string, string> = {
    CREDIT_CARD: "บัตรเครดิต",
    PROMPTPAY: "พร้อมเพย์",
    CASH: "เงินสด",
  };
  return labels[method] || method;
}
