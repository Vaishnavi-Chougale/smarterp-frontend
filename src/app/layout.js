import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "SmartERP — Cloud Billing, Inventory & Accounting",
  description: "A modern Tally-inspired keyboard-first cloud accounting and invoicing platform for Indian SMBs.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
