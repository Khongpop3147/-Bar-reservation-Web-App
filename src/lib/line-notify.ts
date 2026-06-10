/**
 * LINE Messaging API Utility
 * ส่งข้อความแจ้งเตือนผ่าน LINE Messaging API (แทน LINE Notify ที่ปิดให้บริการแล้ว)
 *
 * วิธีตั้งค่า:
 * 1. สร้าง LINE Official Account ที่ https://manager.line.biz/
 * 2. เปิดใช้ Messaging API ที่ https://developers.line.biz/
 * 3. ไปที่ Channel Settings → Messaging API → Issue Channel Access Token (Long-lived)
 * 4. เพิ่ม Official Account เข้ากลุ่ม LINE ที่ต้องการรับแจ้งเตือน
 * 5. ดู Group ID จาก Webhook event หรือใช้ User ID ของ Manager
 * 6. นำ Channel Access Token + Group/User ID มาใส่ในระบบ
 */

const LINE_PUSH_API = "https://api.line.me/v2/bot/message/push";

/**
 * ส่ง Push Message ผ่าน LINE Messaging API
 * @param channelToken - Channel Access Token (Long-lived)
 * @param targetId - User ID หรือ Group ID ที่จะส่งข้อความไป
 * @param message - ข้อความที่จะส่ง
 * @returns true ถ้าส่งสำเร็จ, false ถ้าส่งไม่สำเร็จ
 */
export async function sendLinePushMessage(
  channelToken: string,
  targetId: string,
  message: string
): Promise<boolean> {
  try {
    const response = await fetch(LINE_PUSH_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${channelToken}`,
      },
      body: JSON.stringify({
        to: targetId,
        messages: [
          {
            type: "text",
            text: message,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error(
        `[LINE Messaging API] ส่งไม่สำเร็จ: ${response.status} ${response.statusText}`,
        errorBody
      );
      return false;
    }

    return true;
  } catch (error) {
    console.error("[LINE Messaging API] เกิดข้อผิดพลาด:", error);
    return false;
  }
}

/**
 * สร้างข้อความแจ้งเตือนการจองใหม่
 */
export function buildNewReservationMessage(data: {
  barName: string;
  tableNumber: number;
  seats: number;
  reserveDate: Date;
  totalPrice: number;
  customerName: string;
}) {
  const dateStr = data.reserveDate.toLocaleDateString("th-TH", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return `🔔 มีการจองใหม่!
━━━━━━━━━━━━━━━
🏪 ร้าน: ${data.barName}
🪑 โต๊ะ: ${data.tableNumber} (${data.seats} ที่นั่ง)
📅 วันที่: ${dateStr}
💰 ยอดชำระ: ${data.totalPrice.toLocaleString()} ฿
👤 ลูกค้า: ${data.customerName}
━━━━━━━━━━━━━━━
📌 สถานะ: รอยืนยัน`;
}

/**
 * สร้างข้อความแจ้งเตือนลูกค้าเมื่อทำการจองสำเร็จ
 */
export function buildCustomerReservationMessage(data: {
  barName: string;
  tableNumber: number;
  reserveDate: Date;
}) {
  const dateStr = data.reserveDate.toLocaleDateString("th-TH", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return `✅ ระบบได้รับคำสั่งจองโต๊ะของคุณแล้ว!
━━━━━━━━━━━━━━━
🏪 ร้าน: ${data.barName}
🪑 โต๊ะ: ${data.tableNumber}
📅 วันที่: ${dateStr}
━━━━━━━━━━━━━━━
⏳ รอทางร้านยืนยันการจองเร็วๆ นี้ครับ`;
}

/**
 * สร้างข้อความแจ้งเตือนลูกค้าเมื่อสถานะเปลี่ยน
 */
export function buildCustomerStatusUpdateMessage(data: {
  barName: string;
  tableNumber: number;
  reserveDate: Date;
  status: "CONFIRMED" | "CANCELLED";
}) {
  const dateStr = data.reserveDate.toLocaleDateString("th-TH", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  if (data.status === "CONFIRMED") {
    return `🎉 ร้านยืนยันการจองของคุณแล้ว!
━━━━━━━━━━━━━━━
🏪 ร้าน: ${data.barName}
🪑 โต๊ะ: ${data.tableNumber}
📅 วันที่: ${dateStr}
━━━━━━━━━━━━━━━
เตรียมตัวไปสนุกได้เลยครับ! 🍻`;
  } else {
    return `❌ การจองของคุณถูกยกเลิก
━━━━━━━━━━━━━━━
🏪 ร้าน: ${data.barName}
🪑 โต๊ะ: ${data.tableNumber}
📅 วันที่: ${dateStr}
━━━━━━━━━━━━━━━
ขออภัยในความไม่สะดวกครับ ทางร้านได้ทำการยกเลิกการจองของคุณ`;
  }
}

/**
 * สร้างข้อความแจ้งเตือนแอดมิน/ร้าน เมื่อมีการเปลี่ยนสถานะการจอง
 */
export function buildManagerStatusUpdateMessage(data: {
  barName: string;
  tableNumber: number;
  reserveDate: Date;
  status: "CONFIRMED" | "CANCELLED";
}) {
  const dateStr = data.reserveDate.toLocaleDateString("th-TH", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  if (data.status === "CONFIRMED") {
    return `✅ แอดมินได้ "ยืนยัน" การจองแล้ว!
━━━━━━━━━━━━━━━
🏪 ร้าน: ${data.barName}
🪑 โต๊ะ: ${data.tableNumber}
📅 วันที่: ${dateStr}
━━━━━━━━━━━━━━━`;
  } else {
    return `❌ แอดมินได้ "ยกเลิก" การจอง
━━━━━━━━━━━━━━━
🏪 ร้าน: ${data.barName}
🪑 โต๊ะ: ${data.tableNumber}
📅 วันที่: ${dateStr}
━━━━━━━━━━━━━━━`;
  }
}
