import type { Metadata } from "next";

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

/**
 * Only owns <html>/<body>. The public clone's chrome — the vendored 622 KB `globals.css` and the
 * Quasar `MainLayout` port — moved down into `(site)/layout.tsx` so that `/admin` does not inherit
 * either: Next code-splits CSS per route, so a stylesheet imported in the site layout never reaches
 * the admin routes, and Quasar's reset cannot fight the admin UI.
 *
 * The Quasar platform classes stay on <body> because `site.css` selects on them (`body.desktop`,
 * `.body--light`); they are inert on admin routes, which never load that stylesheet.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className="desktop no-touch body--light">{children}</body>
    </html>
  );
}
