import type { Metadata } from "next";
import Link from "next/link";

import { ensureBaseDirectories } from "../lib/files";

import "./globals.css";

export const metadata: Metadata = {
  title: "小说生产台",
  description: "本地单人使用的小说选题、规划、生成与导出后台",
};

const navItems = [
  { href: "/topics", label: "选题池" },
  { href: "/projects", label: "项目库" },
  { href: "/settings/model", label: "模型设置" },
];

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await ensureBaseDirectories();

  return (
    <html lang="zh-CN">
      <body>
        <div className="app-shell">
          <aside className="sidebar">
            <div className="brand-block">
              <p className="eyebrow">Novel Workbench</p>
              <h1>小说生产台</h1>
              <p className="muted">
                一个本地运行的选题、章纲、正文、导出一体化工作台。
              </p>
            </div>
            <nav className="sidebar-nav">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} className="nav-link">
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="sidebar-card">
              <p className="sidebar-title">V1 边界</p>
              <p className="muted">内核平台无关，首版优先番茄导出，发布环节保留人工确认。</p>
            </div>
          </aside>
          <div className="main-panel">
            <header className="topbar">
              <div>
                <p className="eyebrow">本地单人工作台</p>
                <h2>选题到导出</h2>
              </div>
            </header>
            <main className="page-content">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
