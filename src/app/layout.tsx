import type { Metadata } from "next";
import "./globals.css";
import MainLayout from "@/components/site/layout/MainLayout";

export const metadata: Metadata = {
  metadataBase: new URL("http://localhost:3000"),
  title: "Kiến Mộc Design",
  description: "Kiến Mộc Design - Nội thất & Kiến trúc",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className="desktop no-touch body--light">
        <MainLayout>{children}</MainLayout>
      </body>
    </html>
  );
}
