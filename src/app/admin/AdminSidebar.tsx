"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * The wp-admin rail. Kept client-side only for the active-item highlight, which needs the pathname.
 */
const NAV = [
  { href: "/admin", label: "Bảng tin", icon: "⌂", exact: true },
  { href: "/admin/pages", label: "Trang", icon: "▤" },
  { href: "/admin/posts", label: "Bài blog", icon: "✎" },
  { href: "/admin/post-categories", label: "Danh mục blog", icon: "⌸" },
  // Thẻ dự án của `posts.json` — trước ở `/admin/posts`, nhường đường dẫn đó cho hệ thống blog.
  { href: "/admin/projects", label: "Dự án", icon: "▩" },
  { href: "/admin/media", label: "Thư viện", icon: "▣" },
  { href: "/admin/menu", label: "Menu", icon: "☰" },
  { href: "/admin/health", label: "Kiểm tra dữ liệu", icon: "✓" },
  { href: "/admin/settings", label: "Cài đặt", icon: "⚙" },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <nav className="adm-rail" aria-label="Điều hướng quản trị">
      <Link href="/admin" className="adm-rail__brand">
        Kiến Mộc
        <small>Quản trị</small>
      </Link>
      <ul className="adm-rail__nav">
        {NAV.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className="adm-rail__link"
                aria-current={active ? "page" : undefined}
              >
                <span className="adm-rail__icon" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="adm-rail__label">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
