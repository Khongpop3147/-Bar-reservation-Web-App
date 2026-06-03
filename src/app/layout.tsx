import type { Metadata } from "next";
import { SessionProvider } from "next-auth/react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "BARBOOK — จองร้านเหล้าออนไลน์",
    template: "%s | BARBOOK",
  },
  description:
    "จองโต๊ะร้านเหล้าชั้นนำได้ง่ายๆ เลือกร้าน เลือกวัน เลือกโต๊ะ จ่ายเงินออนไลน์ ครบจบในที่เดียว",
  keywords: ["จองร้านเหล้า", "bar reservation", "จองโต๊ะ", "nightlife", "bangkok bars"],
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th">
      <body>
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
